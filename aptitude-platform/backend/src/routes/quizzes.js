import { Router } from 'express';
import { startQuiz, submitQuiz } from '../controllers/quizzesController.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.post('/start', authRequired, startQuiz);
router.post('/submit', authRequired, submitQuiz);

export default router;