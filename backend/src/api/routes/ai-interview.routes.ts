import { Router } from 'express';
import { AiInterviewController } from '../controllers/ai-interview.controller';
import { authenticate } from '../../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/start', AiInterviewController.start);
router.post('/answer', AiInterviewController.answer);
router.post('/end', AiInterviewController.end);
router.get('/history', AiInterviewController.history);
router.get('/:sessionId', AiInterviewController.getById);

export default router;
