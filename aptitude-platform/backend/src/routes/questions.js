import { Router } from 'express';
import { getQuestions, createQuestion, updateQuestion, deleteQuestion } from '../controllers/questionsController.js';
import { authRequired, adminRequired } from '../middleware/auth.js';

const router = Router();

router.get('/', getQuestions);
router.post('/', authRequired, adminRequired, createQuestion);
router.put('/:id', authRequired, adminRequired, updateQuestion);
router.delete('/:id', authRequired, adminRequired, deleteQuestion);

export default router;