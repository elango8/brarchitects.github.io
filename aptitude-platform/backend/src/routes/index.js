import { Router } from 'express';
import auth from './auth.js';
import topics from './topics.js';
import questions from './questions.js';
import quizzes from './quizzes.js';
import leaderboard from './leaderboard.js';
import forum from './forum.js';
import profile from './profile.js';

const router = Router();

router.use('/auth', auth);
router.use('/topics', topics);
router.use('/questions', questions);
router.use('/quizzes', quizzes);
router.use('/leaderboard', leaderboard);
router.use('/forum', forum);
router.use('/profile', profile);

export default router;