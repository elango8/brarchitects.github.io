import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let pool;

function getConfig() {
  const url = process.env.MYSQL_URL;
  if (url) {
    return { uri: url };
  }
  return {
    host: process.env.MYSQL_HOST || 'localhost',
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'aptitude_db',
  };
}

export async function getPool() {
  if (!pool) {
    const cfg = getConfig();
    if (cfg.uri) {
      pool = await mysql.createPool(cfg.uri + '?timezone=Z&dateStrings=true');
    } else {
      pool = await mysql.createPool({ ...cfg, waitForConnections: true, connectionLimit: 10, queueLimit: 0 });
    }
  }
  return pool;
}

export async function initDb() {
  const pool = await getPool();
  // Create tables
  await pool.execute(`CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user','admin') NOT NULL DEFAULT 'user',
    streak_days INT NOT NULL DEFAULT 0,
    last_activity DATE NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  await pool.execute(`CREATE TABLE IF NOT EXISTS topics (
    id INT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(100) NOT NULL UNIQUE,
    title VARCHAR(150) NOT NULL,
    category ENUM('Quantitative','Logical','Verbal') NOT NULL,
    description TEXT,
    video_url VARCHAR(255),
    formula_link VARCHAR(255)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  await pool.execute(`CREATE TABLE IF NOT EXISTS questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    topic_slug VARCHAR(100) NOT NULL,
    question TEXT NOT NULL,
    option_a VARCHAR(255) NOT NULL,
    option_b VARCHAR(255) NOT NULL,
    option_c VARCHAR(255) NOT NULL,
    option_d VARCHAR(255) NOT NULL,
    answer CHAR(1) NOT NULL,
    difficulty ENUM('easy','medium','hard') DEFAULT 'easy',
    source VARCHAR(255) DEFAULT 'local',
    FOREIGN KEY (topic_slug) REFERENCES topics(slug) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  await pool.execute(`CREATE TABLE IF NOT EXISTS quizzes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    mode ENUM('practice','mock') NOT NULL,
    topic_slug VARCHAR(100) NULL,
    total_questions INT NOT NULL,
    correct_answers INT NOT NULL DEFAULT 0,
    total_time_ms INT NOT NULL DEFAULT 0,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    submitted_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  await pool.execute(`CREATE TABLE IF NOT EXISTS quiz_answers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    quiz_id INT NOT NULL,
    question_id INT NOT NULL,
    selected_option CHAR(1) NULL,
    is_correct TINYINT(1) NULL,
    time_ms INT NOT NULL DEFAULT 0,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  await pool.execute(`CREATE TABLE IF NOT EXISTS forum_posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  await pool.execute(`CREATE TABLE IF NOT EXISTS forum_comments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    post_id INT NOT NULL,
    user_id INT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES forum_posts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  await pool.execute(`CREATE TABLE IF NOT EXISTS user_badges (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    badge_code VARCHAR(50) NOT NULL,
    awarded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_user_badge (user_id, badge_code),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  // Seed topics if empty
  const [rows] = await pool.query('SELECT COUNT(*) as c FROM topics');
  const count = rows?.[0]?.c || 0;
  if (count === 0) {
    const topicsPath = path.join(__dirname, 'data', 'topics.json');
    const topics = JSON.parse(fs.readFileSync(topicsPath, 'utf-8'));
    for (const t of topics) {
      await pool.execute(
        'INSERT INTO topics (slug, title, category, description, video_url, formula_link) VALUES (?,?,?,?,?,?)',
        [t.slug, t.title, t.category, t.description || '', t.video_url || null, t.formula_link || null]
      );
    }
  }

  // Seed sample questions if none
  const [qRows] = await pool.query('SELECT COUNT(*) as c FROM questions');
  const qCount = qRows?.[0]?.c || 0;
  if (qCount === 0) {
    const qsPath = path.join(__dirname, 'data', 'questions', 'sample_questions.json');
    if (fs.existsSync(qsPath)) {
      const data = JSON.parse(fs.readFileSync(qsPath, 'utf-8'));
      for (const q of data) {
        await pool.execute(
          `INSERT INTO questions (topic_slug, question, option_a, option_b, option_c, option_d, answer, difficulty, source)
           VALUES (?,?,?,?,?,?,?,?,?)`,
          [q.topic_slug, q.question, q.option_a, q.option_b, q.option_c, q.option_d, q.answer, q.difficulty || 'easy', q.source || 'seed']
        );
      }
    }
  }
}

export async function query(sql, params) {
  const pool = await getPool();
  const [rows] = await pool.execute(sql, params);
  return rows;
}