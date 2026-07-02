import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from 'dotenv';
import type { ParsedResume } from './interviewer.service';

dotenv.config();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export interface GeneratedQuestion {
    title: string;
    problemStatement: string;
    topic: string;
    difficulty: string;
    type: string;
    idealAnswer: string;
    keyConcepts: string;
    rubric: string;
    category: 'DSA' | 'SYSTEM_DESIGN' | 'BEHAVIORAL';
    followUpHints: string[];
}

export interface QuestionGenerationConfig {
    mode: 'DSA' | 'SYSTEM_DESIGN' | 'BEHAVIORAL' | 'HR' | 'RESUME_BASED' | 'ROLE_BASED';
    difficulty: 'EASY' | 'MEDIUM' | 'HARD';
    count: number;
    topics?: string[];
    resumeData?: ParsedResume;
    role?: string;
}

/**
 * Modular AI Question Generator Service
 * Generates personalized interview questions for every interview mode.
 * Designed to be extensible — add new modes by adding a prompt builder and handler.
 */
export class AIQuestionGeneratorService {
    private model;

    constructor() {
        this.model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    }

    async generateQuestions(config: QuestionGenerationConfig): Promise<GeneratedQuestion[]> {
        const prompt = this.buildPrompt(config);

        try {
            const result = await this.model.generateContent(prompt);
            let text = result.response.text();

            // Clean markdown formatting
            text = text.replace(/```json/g, '').replace(/```/g, '').trim();
            const firstBracket = text.indexOf('[');
            const lastBracket = text.lastIndexOf(']');
            if (firstBracket !== -1 && lastBracket !== -1) {
                text = text.substring(firstBracket, lastBracket + 1);
            }

            const questions: GeneratedQuestion[] = JSON.parse(text);
            return questions.slice(0, config.count);
        } catch (error) {
            console.error('[AIQuestionGenerator] Error generating questions:', error);
            return this.fallbackQuestions(config);
        }
    }

    async generateWeaknessReport(
        skills: string[],
        sessionFeedbacks: string[]
    ): Promise<{ weaknesses: string[]; recommendations: string[]; studyPlan: string }> {
        const prompt = `
        Analyze the following candidate skills and interview feedback to identify weaknesses and generate recommendations.
        
        Skills: ${skills.join(', ')}
        
        Past Interview Feedback:
        ${sessionFeedbacks.map((f, i) => `Session ${i + 1}: ${f}`).join('\n')}
        
        Return ONLY valid JSON (no markdown):
        {
            "weaknesses": ["Specific weakness 1", "Specific weakness 2"],
            "recommendations": ["Concrete recommendation 1", "Concrete recommendation 2"],
            "studyPlan": "A 2-week action plan to address the identified gaps."
        }
        `;

        try {
            const result = await this.model.generateContent(prompt);
            let text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
            const firstBrace = text.indexOf('{');
            const lastBrace = text.lastIndexOf('}');
            if (firstBrace !== -1 && lastBrace !== -1) {
                text = text.substring(firstBrace, lastBrace + 1);
            }
            return JSON.parse(text);
        } catch {
            return {
                weaknesses: ['Unable to detect weaknesses at this time.'],
                recommendations: ['Retake the interview to generate better data.'],
                studyPlan: 'No study plan available.'
            };
        }
    }

    private buildPrompt(config: QuestionGenerationConfig): string {
        switch (config.mode) {
            case 'RESUME_BASED':
                return this.buildResumePrompt(config);
            case 'ROLE_BASED':
                return this.buildRoleBasedPrompt(config);
            case 'DSA':
                return this.buildDSAPrompt(config);
            case 'SYSTEM_DESIGN':
                return this.buildSystemDesignPrompt(config);
            case 'BEHAVIORAL':
                return this.buildBehavioralPrompt(config);
            case 'HR':
                return this.buildHRPrompt(config);
            default:
                return this.buildDSAPrompt(config);
        }
    }

    private buildResumePrompt(config: QuestionGenerationConfig): string {
        const { resumeData, difficulty, count } = config;
        if (!resumeData) return this.buildDSAPrompt(config);

        const skillsStr = (resumeData.skills || []).join(', ');
        const projectsStr = (resumeData.projects || [])
            .map(p => `- Project: ${p.name}: ${p.description} (Technologies used: ${(p.technologies || []).join(', ')})`)
            .join('\n');
        const expStr = (resumeData.experience || [])
            .map(e => `- Role: ${e.role} at ${e.company} (${e.duration}): ${e.description}`)
            .join('\n');

        return `
        You are an expert senior technical interviewer at a top-tier tech company.
        Based on the candidate's resume below, generate ${count} highly personalized, realistic technical interview questions.
        
        Candidate Profile:
        - Technical Skills: ${skillsStr}
        - Projects:\n${projectsStr}
        - Professional Experience:\n${expStr}
        
        Requirements:
        1. Every question must be directly and deeply personalized based on the specific projects, technologies, and experiences listed.
        2. Probing Project Questions: For any listed project (e.g., "SquadUP"), generate questions that ask the candidate to:
           - Explain the architectural design, system components, and data flow.
           - Detail the reasoning behind technology choices (e.g., "Why did you choose MongoDB instead of a relational database?", "Why React?").
           - Explain implementation details (e.g., "How did you implement authentication, security, or state management?").
           - Discuss real-world challenges faced during the project and how they resolved them.
        3. Probing Experience Questions: For professional experience, ask about key deliverables, technical challenges, and engineering trade-offs.
        4. Difficulty: ${difficulty}. Adjust the depth of technical architecture, logic, and trade-off questions to fit this level.
        5. For each question, include specific, relevant follow-up hints that a human interviewer can use to dig deeper.
        
        Return ONLY a JSON array (no markdown block formatting or formatting backticks):
        [
          {
            "title": "Question title (e.g., SquadUP Architecture & DB Selection)",
            "problemStatement": "Full, detailed question statement (3-5 sentences probing their specific work)",
            "topic": "Specific topic from resume (e.g., React hooks, MongoDB scaling, Auth flow)",
            "difficulty": "${difficulty}",
            "type": "TECHNICAL",
            "idealAnswer": "Comprehensive ideal answer detailing what concepts/technologies they must mention",
            "keyConcepts": "Key technical concepts being tested",
            "rubric": "Scoring rubric: What constitutes a strong vs weak answer",
            "category": "SYSTEM_DESIGN", // must be exactly one of: "DSA", "SYSTEM_DESIGN", "BEHAVIORAL"
            "followUpHints": ["Follow-up question 1", "Follow-up question 2"]
          }
        ]
        `;
    }

    private buildDSAPrompt(config: QuestionGenerationConfig): string {
        const topicsStr = (config.topics || ['Arrays', 'Dynamic Programming', 'Trees']).join(', ');
        return `
        Generate ${config.count} challenging DSA interview questions for difficulty: ${config.difficulty}.
        Topics to cover: ${topicsStr}
        
        Requirements:
        1. Each question must include complete problem statement with constraints and examples.
        2. Include optimal algorithm approach in ideal answer.
        3. Rubric should assess time/space complexity awareness.
        
        Return ONLY a JSON array (no markdown):
        [
          {
            "title": "Problem title",
            "problemStatement": "Full problem with constraints and 2 examples",
            "topic": "Specific DSA topic",
            "difficulty": "${config.difficulty}",
            "type": "TECHNICAL",
            "idealAnswer": "Optimal solution approach with complexity analysis",
            "keyConcepts": "Algorithm and data structure concepts tested",
            "rubric": "Scoring rubric",
            "category": "DSA",
            "followUpHints": ["Optimization hint", "Edge case question"]
          }
        ]
        `;
    }

    private buildSystemDesignPrompt(config: QuestionGenerationConfig): string {
        return `
        Generate ${config.count} system design interview questions at ${config.difficulty} level.
        
        Requirements:
        1. Cover real-world system design scenarios (e.g., design Twitter, design a URL shortener).
        2. Include non-functional requirements in the problem statement.
        3. Ideal answer should cover: API design, database choice, caching, scaling, fault tolerance.
        
        Return ONLY a JSON array (no markdown):
        [
          {
            "title": "Design [System Name]",
            "problemStatement": "Full system design challenge with requirements",
            "topic": "System component focus (e.g., Caching, Load Balancing)",
            "difficulty": "${config.difficulty}",
            "type": "TECHNICAL",
            "idealAnswer": "Comprehensive design covering APIs, storage, scaling",
            "keyConcepts": "Architecture patterns tested",
            "rubric": "Scoring rubric for system design evaluation",
            "category": "SYSTEM_DESIGN",
            "followUpHints": ["Scale to 1M users", "Handle geographic distribution"]
          }
        ]
        `;
    }

    private buildBehavioralPrompt(config: QuestionGenerationConfig): string {
        return `
        Generate ${config.count} behavioral interview questions using the STAR method framework.
        
        Requirements:
        1. Questions must probe real past experiences (leadership, conflict, failure, success).
        2. Ideal answer should follow STAR format (Situation, Task, Action, Result).
        3. Include what differentiates a strong vs weak response.
        
        Return ONLY a JSON array (no markdown):
        [
          {
            "title": "Behavioral question title",
            "problemStatement": "Full behavioral question",
            "topic": "Behavioral competency (e.g., Leadership, Conflict Resolution)",
            "difficulty": "${config.difficulty}",
            "type": "HR",
            "idealAnswer": "STAR-format ideal response",
            "keyConcepts": "Soft skills and competencies being assessed",
            "rubric": "What makes a Strong/Average/Weak behavioral answer",
            "category": "BEHAVIORAL",
            "followUpHints": ["What was the outcome?", "What would you do differently?"]
          }
        ]
        `;
    }

    private buildHRPrompt(config: QuestionGenerationConfig): string {
        return `
        Generate ${config.count} HR interview questions for cultural fit and professional assessment.
        
        Requirements:
        1. Cover motivation, career goals, teamwork, and company culture alignment.
        2. Include probing follow-up hints.
        
        Return ONLY a JSON array (no markdown):
        [
          {
            "title": "HR question title",
            "problemStatement": "Full HR question",
            "topic": "HR topic (e.g., Motivation, Career Goals)",
            "difficulty": "${config.difficulty}",
            "type": "HR",
            "idealAnswer": "What an ideal candidate response covers",
            "keyConcepts": "HR competencies assessed",
            "rubric": "Evaluation rubric",
            "category": "BEHAVIORAL",
            "followUpHints": ["Dig deeper into motivation", "Probe for specific examples"]
          }
        ]
        `;
    }

    private buildRoleBasedPrompt(config: QuestionGenerationConfig): string {
        const { role, topics, difficulty, count } = config;
        const roleName = role || 'Software Engineer';
        const topicsStr = (topics && topics.length > 0) ? topics.join(', ') : 'General Software Engineering';

        return `
        You are an expert senior technical interviewer at a top-tier tech company.
        Generate ${count} realistic, professional technical interview questions tailored for the role: "${roleName}".
        The focus areas/languages/technologies selected are: ${topicsStr}.
        Difficulty level: ${difficulty}.

        Requirements:
        1. The questions must strictly target the specific role and selected technologies/topics. For example:
           - For a Frontend Developer role with React, ask about React components, state, reconciliation, hooks, virtual DOM, performance optimization, etc.
           - For a Backend Developer role with Node.js and PostgreSQL, ask about event loops, asynchronous programming, databases, APIs, connection pooling, queries, etc.
           - For mobile/iOS, ask about Swift, memory management (ARC), SwiftUI vs UIKit, etc.
           - Avoid generic DSA questions unless they are specifically related to the languages (e.g. implementing a basic data structure in that language if relevant, but prefer practical development/architecture concepts).
        2. Format: Write a clear problem statement, testing their core understanding of the topic/technology.
        3. Difficulty: ${difficulty}. Adjust the depth of technical architecture, logic, and implementation questions to fit this level.
        4. For each question, include specific, relevant follow-up hints/questions that a human interviewer can use to dig deeper.

        Return ONLY a JSON array (no markdown block formatting or formatting backticks):
        [
          {
            "title": "Question title (e.g., React Virtual DOM & Reconciliation)",
            "problemStatement": "Full, detailed question statement (3-5 sentences probing their specific technical knowledge)",
            "topic": "Specific topic (e.g., React, Node.js, Swift)",
            "difficulty": "${difficulty}",
            "type": "TECHNICAL",
            "idealAnswer": "Comprehensive ideal answer detailing what concepts/technologies they must mention",
            "keyConcepts": "Key technical concepts being tested",
            "rubric": "Scoring rubric: What constitutes a strong vs weak answer",
            "category": "SYSTEM_DESIGN",
            "followUpHints": ["Follow-up question 1", "Follow-up question 2"]
          }
        ]
        `;
    }

    private fallbackQuestions(config: QuestionGenerationConfig): GeneratedQuestion[] {
        if (config.mode === 'ROLE_BASED') {
            const topic = config.topics?.[0] || 'Technical Concepts';
            return [{
                title: `${topic} Concepts & Architecture`,
                problemStatement: `Please describe the core architecture and fundamental concepts of ${topic}. Discuss common design patterns, typical use cases, and how you handle performance optimization and security in this ecosystem.`,
                topic: topic,
                difficulty: config.difficulty,
                type: "TECHNICAL",
                idealAnswer: `Explain key mechanisms, scalability, trade-offs, and best practices of ${topic}.`,
                keyConcepts: `${topic}, Architecture, Optimization`,
                rubric: "Strong: Shows deep architectural understanding and clear trade-offs. Average: Describes basic concepts but lacks scale/security depth. Weak: Superficial knowledge.",
                category: "SYSTEM_DESIGN",
                followUpHints: ["What are the main bottlenecks?", "How do you handle scaling?"]
            }];
        }
        return [{
            title: "Two Sum Problem",
            problemStatement: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.",
            topic: "Arrays & Hashing",
            difficulty: config.difficulty,
            type: "TECHNICAL",
            idealAnswer: "Use a hash map to track complement values. O(n) time, O(n) space.",
            keyConcepts: "Hash maps, two-pass vs one-pass solutions",
            rubric: "Strong: O(n) with hash map. Average: O(n²) brute force. Weak: No working solution.",
            category: "DSA",
            followUpHints: ["Can you solve it in one pass?", "What if the array is sorted?"]
        }];
    }
}
