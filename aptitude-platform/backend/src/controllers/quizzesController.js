import { query } from '../db.js';
import { evaluateBadges } from '../utils/badges.js';

export async function startQuiz(req, res) {
  const { mode = 'practice', topic_slug = null, limit = 10 } = req.body;
  const qLimit = Math.min(Number(limit) || 10, 50);
  let sql = 'SELECT id, topic_slug, question, option_a, option_b, option_c, option_d, answer, difficulty FROM questions';
  const params = [];
  if (mode === 'practice' && topic_slug) {
    sql += ' WHERE topic_slug=?';
    params.push(topic_slug);
  }
  sql += ' ORDER BY RAND() LIMIT ?';
  params.push(qLimit);
  const questions = await query(sql, params);
  const quizRes = await query(
    `INSERT INTO quizzes (user_id, mode, topic_slug, total_questions) VALUES (?,?,?,?)`,
    [req.user.id, mode, topic_slug, questions.length]
  );
  const quizId = quizRes.insertId;
  for (const q of questions) {
    await query(`INSERT INTO quiz_answers (quiz_id, question_id, time_ms) VALUES (?,?,0)`, [quizId, q.id]);
    // Do not send correct answer to client in production; include here for simplicity
    delete q.answer;
  }
  res.json({ quizId, questions });
}

export async function submitQuiz(req, res) {
  const { quizId, answers } = req.body;
  const rows = await query('SELECT id, user_id, total_questions FROM quizzes WHERE id=?', [quizId]);
  if (!rows.length) return res.status(404).json({ error: 'Quiz not found' });
  const quiz = rows[0];
  if (quiz.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

  let correct = 0;
  let totalTime = 0;

  for (const a of answers || []) {
    const qRows = await query('SELECT answer FROM questions WHERE id=?', [a.questionId]);
    if (!qRows.length) continue;
    const isCorrect = (a.selectedOption || '').toUpperCase() === qRows[0].answer;
    if (isCorrect) correct += 1;
    totalTime += Number(a.timeMs || 0);
    await query('UPDATE quiz_answers SET selected_option=?, is_correct=?, time_ms=? WHERE quiz_id=? AND question_id=?', [a.selectedOption, isCorrect ? 1 : 0, Number(a.timeMs || 0), quizId, a.questionId]);
  }

  await query('UPDATE quizzes SET correct_answers=?, total_time_ms=?, submitted_at=CURRENT_TIMESTAMP WHERE id=?', [correct, totalTime, quizId]);

  // Update streak
  const today = new Date().toISOString().slice(0, 10);
  const uRows = await query('SELECT streak_days, last_activity FROM users WHERE id=?', [req.user.id]);
  const user = uRows[0];
  let newStreak = 1;
  if (user.last_activity) {
    const last = new Date(user.last_activity).toISOString().slice(0, 10);
    const diffDays = Math.round((new Date(today) - new Date(last)) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) newStreak = user.streak_days; // same day
    else if (diffDays === 1) newStreak = user.streak_days + 1;
    else newStreak = 1;
  }
  await query('UPDATE users SET streak_days=?, last_activity=? WHERE id=?', [newStreak, today, req.user.id]);

  // Badges
  const accuracyPct = quiz.total_questions ? Math.round((correct / quiz.total_questions) * 100) : 0;
  const avgTimeMs = quiz.total_questions ? Math.round(totalTime / quiz.total_questions) : 0;
  const totalCorrectRows = await query('SELECT SUM(correct_answers) as s FROM quizzes WHERE user_id=?', [req.user.id]);
  const totalCorrect = Number(totalCorrectRows[0].s || 0);
  const badges = evaluateBadges({ accuracyPct, avgTimeMs, streakDays: newStreak, totalCorrect });
  for (const b of badges) {
    try { await query('INSERT IGNORE INTO user_badges (user_id, badge_code) VALUES (?,?)', [req.user.id, b]); } catch {}
  }

  res.json({ correct, totalQuestions: quiz.total_questions, accuracyPct, avgTimeMs, streakDays: newStreak, badgesAwarded: badges });
}