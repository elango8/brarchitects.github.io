import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { initDb } from './db.js';
import routes from './routes/index.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

const corsOrigin = process.env.CORS_ORIGIN?.split(',').map(s => s.trim()) || ['http://localhost:5500', 'http://127.0.0.1:5500', 'http://localhost:3000'];

app.use(helmet());
app.use(cors({
  origin: corsOrigin,
  credentials: false,
}));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, uptime: process.uptime() });
});

app.use('/api', routes);

const server = createServer(app);

(async () => {
  try {
    await initDb();
    server.listen(port, () => console.log(`API listening on http://localhost:${port}`));
  } catch (err) {
    console.error('Failed to initialize DB', err);
    process.exit(1);
  }
})();