# Aptitude Learning & Practice Platform

A professional, responsive, student-friendly platform for learning and practicing aptitude for government exams and college placements.

## Tech Stack
- Frontend: HTML, CSS, JavaScript, Bootstrap 5
- Backend: Node.js, Express.js
- Database: MySQL
- Auth: JWT (Bearer tokens)

## Features
- Learning: Topic-wise short notes, formula sheets, embedded YouTube videos
- Practice: Topic-wise quizzes, random question generator
- Mock Tests: Full-length timed tests
- Leaderboard: Rankings by score and streaks
- Profile: Progress tracking, quiz history, badges
- Community Forum: Simple Q&A board
- Gamification: Badges for accuracy, speed, and daily streaks
- Dark Mode toggle
- SEO-optimized

## Monorepo Structure
```
aptitude-platform/
  frontend/
    index.html
    pages/
      learn.html
      practice.html
      mock.html
      profile.html
      forum.html
      auth.html
    assets/
      css/style.css
      js/
        main.js
        api.js
        auth.js
        quiz.js
        mock.js
        profile.js
        forum.js
  backend/
    package.json
    .env.example
    src/
      app.js
      db.js
      middleware/auth.js
      utils/badges.js
      routes/
        index.js
        auth.js
        topics.js
        questions.js
        quizzes.js
        leaderboard.js
        forum.js
      controllers/
        authController.js
        topicsController.js
        questionsController.js
        quizzesController.js
        leaderboardController.js
        forumController.js
      data/
        topics.json
        questions/
          sample_questions.json
```

## Prerequisites
- Node.js >= 18
- MySQL >= 8 (or MariaDB compatible)

## Backend Setup
1. Copy environment variables
   ```bash
   cd backend
   cp .env.example .env
   ```
   Edit `.env` with your DB credentials.

2. Install dependencies
   ```bash
   npm install
   ```

3. Start the server (dev)
   ```bash
   npm run dev
   ```
   Server starts at `http://localhost:4000` by default.

4. The server will auto-create required tables on first boot and seed topics and sample questions.

## Frontend Setup
You can open `frontend/index.html` directly for local development, or serve it via a static server.

- Quick local preview:
  ```bash
  npx serve frontend
  ```
- Configure backend API URL in `frontend/assets/js/api.js` if not `localhost:4000`.

## Deployment
- Backend: Deploy to Render/Heroku/Railway.
  - Configure environment variables from `.env.example`.
  - Ensure MySQL is reachable (managed DB or separate instance).
- Frontend: Deploy to Netlify/Vercel.
  - Set `API_BASE_URL` to your backend URL in `frontend/assets/js/api.js`.
- Domain: Point your custom domain to Netlify/Vercel; set CORS origin in backend via `CORS_ORIGIN`.

## Environment Variables (.env)
```
PORT=4000
JWT_SECRET=replace_with_long_random_string
CORS_ORIGIN=http://localhost:5500
# Either use MYSQL_URL or individual parts
# MYSQL_URL=mysql://user:pass@host:3306/dbname
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=yourpassword
MYSQL_DATABASE=aptitude_db
``` 

## Adding New Questions
- Add JSON files under `backend/src/data/questions/` following the shape in `sample_questions.json`.
- Or use the Question CRUD APIs (admin user required).
- Restart the server to pick up new seed files, or POST them via API.

## Initial Topics
20+ topics are preconfigured in `backend/src/data/topics.json` and exposed via `GET /api/topics`.

## API Overview
- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- Topics: `GET /api/topics`, `GET /api/topics/:slug`
- Questions: `GET /api/questions?topic=percentages&limit=10&random=1`
- Quizzes: `POST /api/quizzes/start`, `POST /api/quizzes/submit`
- Leaderboard: `GET /api/leaderboard`
- Profile: `GET /api/profile`
- Forum: `GET /api/forum/posts`, `POST /api/forum/posts`, `POST /api/forum/posts/:postId/comments`

## Scripts
- `npm run dev` - nodemon dev server
- `npm start` - production server

## License
MIT