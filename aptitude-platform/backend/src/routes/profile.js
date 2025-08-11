import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';
import { getProfileSummary, getQuizHistory } from '../controllers/profileController.js';

const router = Router();

router.get('/', authRequired, getProfileSummary);
router.get('/history', authRequired, getQuizHistory);

export default router;