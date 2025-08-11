import { Router } from 'express';
import { listPosts, createPost, getPost, addComment } from '../controllers/forumController.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.get('/posts', listPosts);
router.post('/posts', authRequired, createPost);
router.get('/posts/:postId', getPost);
router.post('/posts/:postId/comments', authRequired, addComment);

export default router;