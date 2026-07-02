import { GoogleGenerativeAI } from '@google/generative-ai';
import prisma from '../lib/prisma';
import { AppError } from '../middleware/error.middleware';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export class AiInterviewerService {
  private static model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  static async startSession(userId: string, role: string, difficulty: string) {
    // 1. Generate the first question using Gemini
    const prompt = `You are a professional technical interviewer at a top-tier tech company.
You are starting a mock interview for the role of: "${role}".
The candidate selected the initial difficulty level: "${difficulty}".

Please ask the first realistic, professional interview question suitable for this role and difficulty level.

CRITICAL RULES:
1. Ask exactly ONE question.
2. Do NOT include any greetings, introduction, or conversational preamble (e.g. do not say "Hello, let's start with...", "Sure, here is your question:").
3. Output ONLY the question itself.`;

    let firstQuestion = 'Could you describe a challenging project you worked on recently and the technical trade-offs you had to make?';
    try {
      if (process.env.GEMINI_API_KEY) {
        const result = await this.model.generateContent(prompt);
        const text = result.response.text().trim();
        if (text) {
          firstQuestion = text;
        }
      } else {
        console.warn('GEMINI_API_KEY not found, using fallback greeting question.');
      }
    } catch (err) {
      console.error('Error generating first question from Gemini:', err);
    }

    // 2. Create the AI Interview Session in the database
    const session = await prisma.aiInterviewSession.create({
      data: {
        userId,
        role,
        difficulty,
        status: 'IN_PROGRESS',
        messages: {
          create: {
            sender: 'AI',
            message: firstQuestion,
          },
        },
      },
      include: {
        messages: true,
      },
    });

    return {
      sessionId: session.id,
      firstQuestion,
    };
  }

  static async submitAnswer(sessionId: string, userId: string, answer: string) {
    // 1. Fetch the session and its history
    const session = await prisma.aiInterviewSession.findUnique({
      where: { id: sessionId },
      include: { messages: { orderBy: { timestamp: 'asc' } } },
    });

    if (!session) {
      throw new AppError(404, 'AI Interview Session not found');
    }
    if (session.userId !== userId) {
      throw new AppError(403, 'Access denied to this session');
    }
    if (session.status !== 'IN_PROGRESS') {
      throw new AppError(400, 'Interview is already completed');
    }

    // 2. Save candidate's answer
    const userMsg = await prisma.aiInterviewMessage.create({
      data: {
        sessionId,
        sender: 'USER',
        message: answer,
      },
    });

    // Fetch updated history
    const updatedMessages = await prisma.aiInterviewMessage.findMany({
      where: { sessionId },
      orderBy: { timestamp: 'asc' },
    });

    // 3. Compile history for the prompt
    const conversationHistory = updatedMessages
      .map((msg) => `${msg.sender}: ${msg.message}`)
      .join('\n\n');

    const prompt = `You are a professional technical interviewer at a top-tier tech company conducting an interview for: "${session.role}".
The current difficulty level is: "${session.difficulty}".

Here is the conversation history of the interview so far:
${conversationHistory}

Please evaluate the candidate's latest answer, determine its quality classification, provide constructive feedback, and formulate the next question.

EVALUATION CLASSIFICATION RULES:
1. "STRONG": The answer is correct, precise, and demonstrates strong core concepts.
2. "PARTIAL": The answer is correct but incomplete, missing key details or depth.
3. "VAGUE": The answer is extremely brief, generic, or lacks explanation.
4. "INCORRECT": The answer is incorrect, misguided, or represents fundamental gaps.

DYNAMIC FOLLOW-UP RULES:
1. Remember previous answers and maintain the context of the entire conversation.
2. If the user's answer is "PARTIAL" or "VAGUE", ask a direct follow-up question that drills deeper into that specific concept/topic they just answered, forcing them to clarify or expand (e.g. if they say "React is a JS library", follow up with "Can you explain the Virtual DOM?"). Do NOT pivot to a new topic; explore the depth of their knowledge on this topic.
3. If their answer is "STRONG", ask a more advanced/deeper follow-up question on that concept or transition to a related advanced area.
4. If their answer is "INCORRECT", provide gentle corrective feedback and ask a simplified or introductory follow-up question or pivot.

ADAPTIVE DIFFICULTY RULES:
1. If the candidate answers correctly and shows high-level understanding ("STRONG"), increase the difficulty level (e.g. Easy -> Medium, or Medium -> Hard).
2. If they struggle, answer incorrectly ("INCORRECT"), or show a clear lack of understanding, decrease the difficulty level (e.g. Hard -> Medium, or Medium -> Easy).
3. If they perform adequately but not exceptionally ("PARTIAL" or "VAGUE"), keep the difficulty the same.
4. Difficulty levels must be strictly one of: "Easy", "Medium", "Hard".

Return your response ONLY as a valid JSON object matching the following structure (do NOT wrap it in \`\`\`json or add markdown formatting):
{
  "evaluationQuality": "STRONG", // must be exactly one of: "STRONG", "PARTIAL", "VAGUE", "INCORRECT"
  "feedback": "Concise feedback (1-2 sentences) about their latest answer.",
  "nextQuestion": "The next question to ask. (Follow-up probing deep for partial/vague, advanced for strong, or simplified for incorrect).",
  "difficultyLevel": "Easy" or "Medium" or "Hard",
  "technicalKnowledgeScore": 85, // estimated score (0-100) for the current answer
  "problemSolvingScore": 80, // estimated score (0-100)
  "communicationScore": 90, // estimated score (0-100)
  "confidenceScore": 85 // estimated score (0-100)
}`;

    let feedback = "Thanks for your response. Let's move on.";
    let nextQuestion = "Can you explain the trade-offs of the database storage engine you'd use for high-write loads?";
    let difficultyLevel = session.difficulty;
    let evaluationQuality = "VAGUE";
    let score = 70;

    try {
      if (process.env.GEMINI_API_KEY) {
        const result = await this.model.generateContent(prompt);
        let text = result.response.text().trim();
        
        // Clean markdown backticks
        text = text.replace(/```json/gi, '').replace(/```/g, '').trim();
        const firstBrace = text.indexOf('{');
        const lastBrace = text.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace !== -1) {
          text = text.substring(firstBrace, lastBrace + 1);
        }

        const parsed = JSON.parse(text);
        feedback = parsed.feedback || feedback;
        nextQuestion = parsed.nextQuestion || nextQuestion;
        difficultyLevel = parsed.difficultyLevel || difficultyLevel;
        evaluationQuality = parsed.evaluationQuality || evaluationQuality;
        score = parsed.technicalKnowledgeScore ?? score;
      }
    } catch (err) {
      console.error('Error generating adaptive follow-up from Gemini:', err);
    }

    // 4. Update the USER's message with evaluation data
    await prisma.aiInterviewMessage.update({
      where: { id: userMsg.id },
      data: {
        evaluationQuality,
        feedback,
        score,
      },
    });

    // 5. Save AI's response (nextQuestion) and update session difficulty
    await prisma.aiInterviewMessage.create({
      data: {
        sessionId,
        sender: 'AI',
        message: nextQuestion,
      },
    });

    await prisma.aiInterviewSession.update({
      where: { id: sessionId },
      data: { difficulty: difficultyLevel },
    });

    return {
      nextQuestion,
      difficultyLevel,
      feedback,
      evaluationQuality,
    };
  }

  static async endSession(sessionId: string, userId: string) {
    const session = await prisma.aiInterviewSession.findUnique({
      where: { id: sessionId },
      include: { messages: { orderBy: { timestamp: 'asc' } } },
    });

    if (!session) {
      throw new AppError(404, 'AI Interview Session not found');
    }
    if (session.userId !== userId) {
      throw new AppError(403, 'Access denied to this session');
    }

    // Mark completed
    const endedAt = new Date();
    await prisma.aiInterviewSession.update({
      where: { id: sessionId },
      data: {
        status: 'COMPLETED',
        endedAt,
      },
    });

    const conversationHistory = session.messages
      .map((msg) => `${msg.sender}: ${msg.message}`)
      .join('\n\n');

    const prompt = `You are a professional technical interviewer at a top-tier tech company.
You have just completed a mock interview for the role of: "${session.role}".

Here is the conversation history of the interview:
${conversationHistory}

Please perform a comprehensive, professional recruiter-style evaluation of the candidate's performance across the entire interview.

SCORING METRICS (Use a precise Float scale from 1.0 to 10.0, e.g. 7.5, 8.2):
1. Technical Knowledge: Depth of understanding of concepts, correctness of answers.
2. Communication: Clarity, structure, articulation of thoughts.
3. Confidence: Directness, assurance under questioning.
4. Problem Solving: Analytical thinking, approach to complex topics.
5. Clarity: Conciseness, precision, avoiding rambling or filler.
6. Domain Knowledge: Understanding of the specific role and technology domain.
7. Overall Score: Weighted average of the above metrics.

FINAL RECOMMENDATION VERDICT:
You must determine a final hiring recommendation:
- "Strong Hire": Outstanding technical depth, high scores across all pillars.
- "Hire": Solid conceptual understanding, minor areas of improvement.
- "Borderline": Adequate performance but notable gaps in multiple areas.
- "Reject": Fundamental gaps in technical depth, communication, or key requirements.

Return your evaluation ONLY as a valid JSON object matching the following structure (do NOT wrap it in \`\`\`json or add markdown formatting):
{
  "overallScore": 8.5, // float 1.0 to 10.0
  "technicalScore": 8.0, // float 1.0 to 10.0
  "communicationScore": 9.0, // float 1.0 to 10.0
  "problemSolvingScore": 8.5, // float 1.0 to 10.0
  "confidenceScore": 8.0, // float 1.0 to 10.0
  "clarityScore": 8.5, // float 1.0 to 10.0
  "domainKnowledgeScore": 9.0, // float 1.0 to 10.0
  "verdict": "Strong Hire", // must be exactly one of: "Strong Hire", "Hire", "Borderline", "Reject"
  "strengths": [
    "Highlight a technical or communication strength",
    "Highlight another strength..."
  ],
  "weaknesses": [
    "Highlight an area of struggle or knowledge gap",
    "Highlight another weakness..."
  ],
  "improvementAreas": [
    "Actionable advice on how to improve",
    "Another suggestion..."
  ],
  "suggestedTopics": [
    "Topic or concept to review (e.g. React Virtual DOM, Database Indices)",
    "Another suggested topic..."
  ]
}`;

    let overallScore = 7.0;
    let technicalScore = 7.0;
    let communicationScore = 7.0;
    let problemSolvingScore = 7.0;
    let confidenceScore = 7.0;
    let clarityScore = 7.0;
    let domainKnowledgeScore = 7.0;
    let verdict = "Borderline";
    let strengths = ['Good baseline understanding of technical concepts.', 'Willingness to explain implementation decisions.'];
    let weaknesses = ['Could dive deeper into system scalability trade-offs.', 'Some answers could benefit from more structured examples.'];
    let improvementAreas = ['Practice mock interviews focusing on system design patterns.', 'Leverage the STAR method to describe project experience.'];
    let suggestedTopics = ['System Design Patterns', 'STAR Method Practice'];

    try {
      if (process.env.GEMINI_API_KEY) {
        const result = await this.model.generateContent(prompt);
        let text = result.response.text().trim();
        
        // Clean markdown backticks
        text = text.replace(/```json/gi, '').replace(/```/g, '').trim();
        const firstBrace = text.indexOf('{');
        const lastBrace = text.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace !== -1) {
          text = text.substring(firstBrace, lastBrace + 1);
        }

        const parsed = JSON.parse(text);
        overallScore = parsed.overallScore ?? overallScore;
        technicalScore = parsed.technicalScore ?? technicalScore;
        communicationScore = parsed.communicationScore ?? communicationScore;
        problemSolvingScore = parsed.problemSolvingScore ?? problemSolvingScore;
        confidenceScore = parsed.confidenceScore ?? confidenceScore;
        clarityScore = parsed.clarityScore ?? clarityScore;
        domainKnowledgeScore = parsed.domainKnowledgeScore ?? domainKnowledgeScore;
        verdict = parsed.verdict ?? verdict;
        strengths = parsed.strengths ?? strengths;
        weaknesses = parsed.weaknesses ?? weaknesses;
        improvementAreas = parsed.improvementAreas ?? improvementAreas;
        suggestedTopics = parsed.suggestedTopics ?? suggestedTopics;
      }
    } catch (err) {
      console.error('Error generating final report from Gemini:', err);
    }

    // Save the analysis report
    const analysis = await prisma.aiInterviewAnalysis.upsert({
      where: { sessionId },
      update: {
        technicalScore,
        communicationScore,
        problemSolvingScore,
        confidenceScore,
        clarityScore,
        domainKnowledgeScore,
        overallScore,
        strengths,
        weaknesses,
        improvementAreas,
        suggestedTopics,
        verdict,
      },
      create: {
        sessionId,
        technicalScore,
        communicationScore,
        problemSolvingScore,
        confidenceScore,
        clarityScore,
        domainKnowledgeScore,
        overallScore,
        strengths,
        weaknesses,
        improvementAreas,
        suggestedTopics,
        verdict,
      },
    });

    // Update the session's overall score
    await prisma.aiInterviewSession.update({
      where: { id: sessionId },
      data: { score: overallScore },
    });

    return {
      finalScore: overallScore,
      technicalScore,
      communicationScore,
      problemSolvingScore,
      confidenceScore,
      clarityScore,
      domainKnowledgeScore,
      strengths,
      weaknesses,
      improvementAreas,
      suggestedTopics,
      verdict,
    };
  }

  static async getSession(sessionId: string, userId: string) {
    const session = await prisma.aiInterviewSession.findUnique({
      where: { id: sessionId },
      include: {
        messages: {
          orderBy: {
            timestamp: 'asc',
          },
        },
        analysis: true,
      },
    });
    if (!session) {
      throw new AppError(404, 'AI Interview Session not found');
    }
    if (session.userId !== userId) {
      throw new AppError(403, 'Access denied to this session');
    }
    return session;
  }

  static async getHistory(userId: string) {
    return prisma.aiInterviewSession.findMany({
      where: { userId },
      include: {
        analysis: true,
      },
      orderBy: {
        startedAt: 'desc',
      },
    });
  }
}
