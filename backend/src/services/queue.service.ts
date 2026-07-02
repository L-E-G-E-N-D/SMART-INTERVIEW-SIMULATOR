import { Queue, Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import { EvaluationService } from './evaluation.service';
import { ResumeService } from './resume.service';

const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', {
    maxRetriesPerRequest: null,
});

// Queues
export const evaluationQueue = new Queue('evaluation', { connection });
export const resumeQueue = new Queue('resume-parsing', { connection });

// Workers
new Worker('evaluation', async (job: Job) => {
  console.log(`[Worker] Processing evaluation for session: ${job.data.sessionId}`);
  await EvaluationService.evaluateSession(job.data.sessionId, job.data.userId);
}, { connection });

new Worker('resume-parsing', async (job: Job) => {
  console.log(`[Worker] Parsing resume for user: ${job.data.userId}`);
  const resumeService = new ResumeService();
  await resumeService.parseAndSaveResume(job.data.userId, Buffer.from(job.data.buffer));
}, { connection });

console.log('[QueueService] Background workers initialized');
