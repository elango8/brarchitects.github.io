import { query } from '../db.js';

export async function listPosts(req, res) {
  const rows = await query(
    `SELECT p.id, p.title, LEFT(p.content, 200) as excerpt, p.created_at, u.name as author
     FROM forum_posts p JOIN users u ON u.id = p.user_id
     ORDER BY p.created_at DESC LIMIT 100`, []);
  res.json(rows);
}

export async function createPost(req, res) {
  const { title, content } = req.body;
  if (!title || !content) return res.status(400).json({ error: 'Missing fields' });
  const result = await query('INSERT INTO forum_posts (user_id, title, content) VALUES (?,?,?)', [req.user.id, title, content]);
  res.status(201).json({ id: result.insertId });
}

export async function getPost(req, res) {
  const { postId } = req.params;
  const posts = await query(
    `SELECT p.id, p.title, p.content, p.created_at, u.name as author
     FROM forum_posts p JOIN users u ON u.id=p.user_id WHERE p.id=?`, [postId]);
  if (!posts.length) return res.status(404).json({ error: 'Not found' });
  const comments = await query(
    `SELECT c.id, c.content, c.created_at, u.name as author
     FROM forum_comments c JOIN users u ON u.id=c.user_id WHERE c.post_id=? ORDER BY c.created_at ASC`, [postId]);
  res.json({ post: posts[0], comments });
}

export async function addComment(req, res) {
  const { postId } = req.params;
  const { content } = req.body;
  if (!content) return res.status(400).json({ error: 'Missing content' });
  const result = await query('INSERT INTO forum_comments (post_id, user_id, content) VALUES (?,?,?)', [postId, req.user.id, content]);
  res.status(201).json({ id: result.insertId });
}