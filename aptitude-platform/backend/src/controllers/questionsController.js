import { query } from '../db.js';

export async function getQuestions(req, res) {
  const { topic, limit = 10, random = '1' } = req.query;
  const params = [];
  let sql = 'SELECT id, topic_slug, question, option_a, option_b, option_c, option_d, answer, difficulty FROM questions';
  if (topic) {
    sql += ' WHERE topic_slug=?';
    params.push(topic);
  }
  sql += random === '1' ? ' ORDER BY RAND()' : ' ORDER BY id DESC';
  sql += ' LIMIT ?';
  params.push(Number(limit));
  const rows = await query(sql, params);
  res.json(rows);
}

export async function createQuestion(req, res) {
  const { topic_slug, question, option_a, option_b, option_c, option_d, answer, difficulty } = req.body;
  if (!topic_slug || !question || !option_a || !option_b || !option_c || !option_d || !answer) {
    return res.status(400).json({ error: 'Missing fields' });
  }
  const result = await query(
    `INSERT INTO questions (topic_slug, question, option_a, option_b, option_c, option_d, answer, difficulty)
     VALUES (?,?,?,?,?,?,?,?)`,
    [topic_slug, question, option_a, option_b, option_c, option_d, answer, difficulty || 'easy']
  );
  res.status(201).json({ id: result.insertId });
}

export async function updateQuestion(req, res) {
  const { id } = req.params;
  const { topic_slug, question, option_a, option_b, option_c, option_d, answer, difficulty } = req.body;
  await query(
    `UPDATE questions SET topic_slug=?, question=?, option_a=?, option_b=?, option_c=?, option_d=?, answer=?, difficulty=? WHERE id=?`,
    [topic_slug, question, option_a, option_b, option_c, option_d, answer, difficulty || 'easy', id]
  );
  res.json({ ok: true });
}

export async function deleteQuestion(req, res) {
  const { id } = req.params;
  await query('DELETE FROM questions WHERE id=?', [id]);
  res.json({ ok: true });
}