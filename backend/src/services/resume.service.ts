import { GoogleGenerativeAI } from "@google/generative-ai";
import prisma from '../lib/prisma';
import { AppError } from '../middleware/error.middleware';
import dotenv from 'dotenv';

dotenv.config();

// pdf-parse is a CJS module; lazy load it inside the method to avoid top-level issues
// eslint-disable-next-line @typescript-eslint/no-require-imports
// const pdf = require('pdf-parse'); // We will require it inside the method

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export class ResumeService {
    private model;

    constructor() {
        this.model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    }

    async parseAndSaveResume(userId: string, fileBuffer: Buffer) {
        try {
            // Lazy load pdf-parse
            // eslint-disable-next-line @typescript-eslint/no-require-imports
            const pdf = require('pdf-parse');
            
            // 1. Extract text from PDF
            const data = await pdf(fileBuffer);
            const rawText = data.text;

            if (!rawText || rawText.trim().length === 0) {
                throw new AppError(400, 'Could not extract text from the provided PDF.');
            }

            // 2. Parse using AI
            const prompt = `
            You are an expert technical recruiter and resume parser.
            Extract the following information from the provided resume text and return it as a structured JSON object.
            
            Format requirements:
            - ONLY return valid JSON. No markdown backticks.
            - Extract a list of technical skills.
            - Extract a list of experiences (company, role, duration, description).
            - Extract a list of projects (name, description, technologies used).
            - Extract education details.

            Return JSON format:
            {
                "skills": ["React", "Node.js", "Python"],
                "experience": [
                    { "company": "Tech Corp", "role": "Software Engineer", "duration": "2020-2023", "description": "Did things" }
                ],
                "projects": [
                    { "name": "App", "description": "Built an app", "technologies": ["React", "Firebase"] }
                ],
                "education": [
                    { "institution": "University", "degree": "BS CS", "year": "2020" }
                ]
            }

            Resume Text:
            ${rawText}
            `;

            const result = await this.model.generateContent(prompt);
            let text = result.response.text();
            
            // Clean up markdown formatting if present
            text = text.replace(/```json/g, '').replace(/```/g, '').trim();
            const firstBrace = text.indexOf('{');
            const lastBrace = text.lastIndexOf('}');
            if (firstBrace !== -1 && lastBrace !== -1) {
                text = text.substring(firstBrace, lastBrace + 1);
            }

            const parsedData = JSON.parse(text);

            // 3. Save to database
            const resume = await prisma.resume.upsert({
                where: { userId },
                update: {
                    content: rawText,
                    parsed: parsedData
                },
                create: {
                    userId,
                    content: rawText,
                    parsed: parsedData
                }
            });

            return resume;
        } catch (error) {
            console.error('Resume parsing error:', error);
            if (error instanceof AppError) throw error;
            throw new AppError(500, 'Failed to process resume.');
        }
    }

    async getResume(userId: string) {
        const resume = await prisma.resume.findUnique({
            where: { userId }
        });
        
        if (!resume) {
            throw new AppError(404, 'No resume found for this user.');
        }
        
        return resume;
    }
}
