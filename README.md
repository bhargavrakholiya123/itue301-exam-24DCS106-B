# MediSlot Clinic Appointment Booking System

Full-stack clinic appointment booking platform built for the ITUE301 practical examination at CSPIT, CHARUSAT.

## Tech Stack

- **Frontend:** React, Vite, React Router DOM, Context API, JavaScript, CSS
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `node-cache`, Node.js built-in `events` (`EventEmitter`)

## Project Structure

```text
.
├── frontend/          # Vite + React frontend application
├── backend/           # Node.js + Express + Mongoose REST API
├── README.md
└── .gitignore
```

## Setup

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

### 3. Seed Doctors
```bash
cd backend
npm run seed:doctors
```

## In-Memory Caching Measurements (`GET /api/v1/doctors`)

Measured locally against the Express server (`node-cache` with `stdTTL: 60` seconds, cache key `doctors:all`, local MongoDB 8.2.6) using Node `fetch`:

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --------- | -------------------- | ------------------- |
| 1         | 8.76                 | 2.75                |
| 2         | 7.43                 | 2.48                |
| 3         | 4.60                 | 2.17                |
| **Average** | **6.93 ms**        | **2.47 ms**         |

- `PATCH /api/v1/doctors/:id` invalidates `doctors:all`, causing the subsequent `GET /api/v1/doctors` request to return `X-Cache: MISS`.

