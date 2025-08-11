import { Router } from 'express';
import { listTopics, getTopic } from '../controllers/topicsController.js';

const router = Router();
router.get('/', listTopics);
router.get('/:slug', getTopic);
export default router;