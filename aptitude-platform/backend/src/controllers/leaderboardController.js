import { query } from '../db.js';

export async function getLeaderboard(req, res) {
  const rows = await query(
    `SELECT u.id as user_id, u.name, u.streak_days,
            SUM(q.correct_answers) as total_correct,
            COUNT(q.id) as quizzes
     FROM users u
     JOIN quizzes q ON q.user_id = u.id
     WHERE q.submitted_at >= DATE_SUB(CURRENT_DATE(), INTERVAL 30 DAY)
     GROUP BY u.id, u.name, u.streak_days
     ORDER BY total_correct DESC, u.streak_days DESC
     LIMIT 50`,
    []
  );
  res.json(rows);
}