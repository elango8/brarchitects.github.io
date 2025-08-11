import { query } from '../db.js';

export async function getProfileSummary(req, res) {
  const userId = req.user.id;
  const [me] = await query('SELECT id, name, email, streak_days, last_activity FROM users WHERE id=?', [userId]);
  const statsRows = await query(
    `SELECT COUNT(*) as quizzes, COALESCE(SUM(correct_answers),0) as total_correct,
            COALESCE(SUM(total_questions),0) as total_questions, COALESCE(SUM(total_time_ms),0) as total_time_ms
     FROM quizzes WHERE user_id=? AND submitted_at IS NOT NULL`, [userId]
  );
  const stats = statsRows[0] || {};
  const accuracyPct = stats.total_questions ? Math.round((stats.total_correct / stats.total_questions) * 100) : 0;
  const badges = await query('SELECT badge_code, awarded_at FROM user_badges WHERE user_id=? ORDER BY awarded_at DESC', [userId]);
  res.json({
    user: me,
    quizzes: Number(stats.quizzes || 0),
    totalCorrect: Number(stats.total_correct || 0),
    totalQuestions: Number(stats.total_questions || 0),
    accuracyPct,
    totalTimeMs: Number(stats.total_time_ms || 0),
    badges
  });
}

export async function getQuizHistory(req, res) {
  const userId = req.user.id;
  const rows = await query(
    `SELECT id, mode, topic_slug, total_questions, correct_answers, total_time_ms, submitted_at
     FROM quizzes WHERE user_id=? AND submitted_at IS NOT NULL ORDER BY submitted_at DESC LIMIT 50`, [userId]
  );
  res.json(rows);
}