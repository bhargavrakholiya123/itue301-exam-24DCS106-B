# MediSlot Clinic Appointment Booking System

## A. Project Overview

**MediSlot** is a full-stack clinic appointment booking platform built for the **ITUE301 Practical Examination** at CSPIT, CHARUSAT. It allows patients to browse available doctors, book in-person or video consultations with automatic fee calculation, view and filter their bookings, and cancel appointments while freeing cancelled slots for other patients.

### User Roles

- **Patient:** Register, log in, view available doctors, book appointments, view personal appointment history with client-side filters, and cancel `booked` appointments.
- **Doctor:** Log in, view/manage availability (`isAvailable`), and advance assigned appointments through the clinic status workflow (`booked` → `checked-in` → `in-consultation` → `completed`).
- **Admin:** Supported in the `User` schema (`role: 'admin'`) and role-based authorization middleware (`authorize('admin')`), with no separate admin dashboard required.

---

## B. Technology Stack

- **Frontend:** React 19, Vite 6, React Router DOM 7, Context API, JavaScript, CSS
- **Backend:** Node.js, Express.js 5, Mongoose 9, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `node-cache`, Node.js built-in `events` (`EventEmitter`), `cors`, `dotenv`
- **Database:** MongoDB (local MongoDB 8.2.6 / MongoDB Compass)
- **Tools:** Postman / Thunder Client, MongoDB Compass, Browser DevTools, Git & GitHub

---

## C. Folder Structure

```text
itue301-exam-24DCS106-B/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── appointmentController.js
│   │   ├── authController.js
│   │   └── doctorController.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── seed/
│   │   └── seedDoctors.js
│   ├── utils/
│   │   └── cache.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── DoctorPanel.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyAppointmentsPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## D. Installation and Execution

### 1. MongoDB Setup

Ensure MongoDB is running locally on `127.0.0.1:27017` (or configure a MongoDB Atlas connection string). You can inspect collections (`users`, `doctors`, `appointments`) and indexes in **MongoDB Compass** using `mongodb://127.0.0.1:27017/medislot`.

### 2. Environment Variables

Create `.env` files from the provided `.env.example` templates (never commit `.env` files):

**`backend/.env.example`**

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/medislot
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1h
```

**`frontend/.env.example`**

```env
VITE_API_URL=http://localhost:5000/api/v1
```

### 3. Backend Setup & Execution

```bash
cd backend
npm install
npm run seed:doctors
npm run dev
```

### 4. Frontend Setup & Execution

```bash
cd frontend
npm install
npm run dev
```

For production preview:

```bash
cd frontend
npm run build
npm run preview
```

---

## E. API Documentation

Base URL: `/api/v1`

| Endpoint                            | Method    | Auth & Role                 | Purpose                                                                                              |
| ----------------------------------- | --------- | --------------------------- | ---------------------------------------------------------------------------------------------------- |
| `/api/v1/auth/register`           | `POST`  | Public                      | Register a new user (always forces `role = 'patient'`, hashes password with `bcryptjs`)          |
| `/api/v1/auth/login`              | `POST`  | Public                      | Authenticate user and return 1-hour JWT token + user profile without password                        |
| `/api/v1/doctors`                 | `GET`   | Public                      | List all doctors with fee and availability (cached via `node-cache` with `X-Cache` header)       |
| `/api/v1/doctors/:id`             | `PATCH` | `authGuard` + `doctor`  | Toggle own doctor `isAvailable` flag and invalidate `doctors:all` cache                          |
| `/api/v1/appointments`            | `POST`  | `authGuard` + `patient` | Validate input, compute fee on backend, book slot atomically, and emit `appointment-booked`        |
| `/api/v1/appointments/my`         | `GET`   | `authGuard` + `patient` | Fetch logged-in patient's appointments sorted by date descending with doctor details                 |
| `/api/v1/appointments/:id/cancel` | `PATCH` | `authGuard` (owner)       | Cancel own `booked` appointment so the time slot becomes bookable again                            |
| `/api/v1/appointments/:id/status` | `PATCH` | `authGuard` + `doctor`  | Advance assigned appointment strictly along `booked → checked-in → in-consultation → completed` |

---

## F. Richardson Maturity Model

**Level Reached: Level 2 (HTTP Verbs + Resource URIs + Status Codes)**
MediSlot organizes endpoints around distinct resource URIs (`/doctors`, `/appointments`) and uses standard HTTP methods (`GET`, `POST`, `PATCH`) with meaningful status codes (`200`, `201`, `400`, `401`, `403`, `409`). It does not reach Level 3 because responses do not embed hypermedia (HATEOAS) action links for state transitions.

---

## G. Bundle-Size Comparison (`npm run build`)

| Build                                                   | Main JS bundle size                |
| ------------------------------------------------------- | ---------------------------------- |
| Before lazy loading (`dist/assets/index-DBRXJSgz.js`) | `277.74 kB` (gzip: `87.48 kB`) |
| After lazy loading (`dist/assets/index-DO8HjBkh.js`)  | `277.40 kB` (gzip: `87.65 kB`) |

- Separate lazy-loaded chunk: `dist/assets/DoctorPanel-DCjHen4y.js` — `2.01 kB` (gzip: `0.93 kB`).

---

## H. Cache Performance (`GET /api/v1/doctors`)

Measured locally against the Express server (`node-cache` with `stdTTL: 60` seconds, cache key `doctors:all`, local MongoDB 8.2.6):

| Request #         | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| ----------------- | ---------------------- | --------------------- |
| 1                 | 8.76                   | 2.75                  |
| 2                 | 7.43                   | 2.48                  |
| 3                 | 4.60                   | 2.17                  |
| **Average** | **6.93 ms**      | **2.47 ms**     |

Cache hits are roughly **2.8x faster** (`2.47 ms` vs `6.93 ms`) because `node-cache` serves the serialized doctor list directly from process memory and avoids a MongoDB network/query round-trip.

---

## I. Scaling Analysis

Running three MediSlot instances behind a load balancer breaks in-process `node-cache`, causing stale reads when one instance invalidates `doctors:all` while the other two still serve old availability, so caching must move to a shared distributed cache like **Redis**. In-process `EventEmitter` reminders are neither shared across instances nor durable across crashes, so background jobs should be published to a durable message broker such as **RabbitMQ** or a persistent job queue. Concurrent slot bookings across different instances can pass separate `findOne` checks simultaneously, requiring database-enforced atomic slot reservation via MongoDB's unique partial compound index (`unique_active_doctor_slot`) or transactions. Overall, horizontal scaling requires keeping every Express instance **stateless** and externalizing all shared state (cache, queues, and concurrency locks) to dedicated infrastructure.
