import { Router } from 'express';
import { SessionController } from '../controllers/session.controller';
import { authenticate } from '../../middleware/auth.middleware';

/**
 * @swagger
 * tags:
 *   name: Sessions
 *   description: Interview session management and real-time interaction
 */

const router = Router();

router.use(authenticate);

/**
 * @swagger
 * /api/sessions:
 *   post:
 *     summary: Create a new interview session
 *     tags: [Sessions]
 *     responses:
 *       200:
 *         description: Session created successfully
 */
router.post('/', SessionController.create);
router.get('/', SessionController.getMySessions);
router.get('/history', SessionController.getMySessions);

/**
 * @swagger
 * /api/sessions/{id}/interact:
 *   post:
 *     summary: Interact with the AI interviewer
 *     tags: [Sessions]
 */
router.post('/:id/interact', SessionController.interact);

/**
 * @swagger
 * /api/sessions/{id}/execute-code:
 *   post:
 *     summary: Execute code in the simulation environment
 *     tags: [Sessions]
 */
router.post('/:id/execute-code', SessionController.executeCode);

router.get('/:id', SessionController.getById);
router.patch('/:id/status', SessionController.updateStatus);
router.post('/:id/answer', SessionController.submitAnswer);
router.patch('/:id/publish', SessionController.publish);

export default router;
