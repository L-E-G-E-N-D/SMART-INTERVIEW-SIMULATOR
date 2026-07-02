import { Router } from 'express';
import multer from 'multer';
import { ResumeService } from '../services/resume.service';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();
const upload = multer({
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
});
const resumeService = new ResumeService();

router.post('/upload', authenticate, upload.single('resume'), async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No resume file provided' });
        }
        
        const resume = await resumeService.parseAndSaveResume(req.user!.userId, req.file.buffer);
        res.json(resume.parsed);
    } catch (error) {
        next(error);
    }
});

router.get('/', authenticate, async (req, res, next) => {
    try {
        const resume = await resumeService.getResume(req.user!.userId);
        res.json(resume.parsed);
    } catch (error) {
        next(error);
    }
});

export default router;
