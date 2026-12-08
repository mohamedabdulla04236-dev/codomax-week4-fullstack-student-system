# Week 4 — Full Stack Student Management System

Complete full-stack Student Management System built with **React.js, Node.js, Express.js, and MySQL** for Module 04 of the Codomax Digital Solutions Full Stack Web Development Internship.

## Architecture
- `frontend/` — Vite + React.js SPA with registration form, live search, department filter, sorting, inline edit, confirmed delete, and database connection status
- `backend/` — Express.js REST API (`mysql2/promise`) with parameterized SQL queries, input validation, duplicate detection, and static serving of the built React production bundle (`frontend/dist`)

## Setup & Commands
1. Configure `backend/.env` from `backend/.env.example` with your MySQL host, user, password, and database name (`fullstack_student_db`).
2. Install dependencies, build the frontend, run tests, and start the unified full-stack server:
```bash
npm run install:all
npm run build
npm test
npm start
```
The server listens on `http://127.0.0.1:5001` and serves both the React UI and `/api/*` endpoints.
