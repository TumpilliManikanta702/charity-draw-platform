# HopeDraw - Charity Draw Platform

A production-ready full-stack web application for competitive golf scoring, monthly prize draws, and global charity support.

## 🚀 Tech Stack
- **Frontend**: React (Vite) + Tailwind CSS + Framer Motion
- **Backend**: Node.js + Express
- **Database**: Supabase (PostgreSQL)
- **Auth**: JWT-based Authentication with Bcrypt hashing

## ✨ Core Features
- **Secure Auth**: Signup/Login with rate limiting and input validation.
- **Score Management**: Strict "Latest 5" logic - adding a new score removes the oldest.
- **Global Draws**: Admin-triggered monthly draws with prize distribution (40/35/25%) and rollover jackpots.
- **Charity Integration**: Users choose a charity to support; a percentage of every win goes to the cause.
- **Admin Control**: Full management of users, scores, charities, and the global draw cycle.

## 🛠️ Local Setup

### 1. Database (Supabase)
- Create a Supabase project.
- Run the provided `init.sql` (found in the backend folder) in the SQL Editor to set up tables.

### 2. Backend
- Navigate to `backend/`
- Create a `.env` file with:
  ```env
  PORT=5000
  DATABASE_URL=your_postgresql_connection_string
  SUPABASE_URL=your_supabase_url
  SUPABASE_KEY=your_supabase_anon_key
  JWT_SECRET=your_jwt_secret
  ```
- Run: `npm install`
- Run: `npm run dev`

### 3. Frontend
- Navigate to `frontend/`
- Create a `.env` file with:
  ```env
  VITE_API_URL=http://localhost:5000/api
  ```
- Run: `npm install`
- Run: `npm run dev`

## 🔐 Role-Based Access
- **User**: Access dashboard, add scores, play draws, view winnings.
- **Admin**: Access control center, manage all users/scores/charities, trigger global draws.

---
Built as a polished MVP for developer evaluation.
