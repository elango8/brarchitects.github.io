import { query } from '../db.js';

export async function listTopics(req, res) {
  const rows = await query('SELECT slug, title, category, description, video_url, formula_link FROM topics ORDER BY category, title', []);
  res.json(rows);
}

export async function getTopic(req, res) {
  const { slug } = req.params;
  const rows = await query('SELECT slug, title, category, description, video_url, formula_link FROM topics WHERE slug=?', [slug]);
  if (!rows.length) return res.status(404).json({ error: 'Not found' });
  res.json(rows[0]);
}