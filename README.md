# Book a Doctor

A full-stack healthcare appointment booking platform built with the **MERN stack** (MongoDB, Express.js, React, Node.js). Patients can browse doctors, book and manage appointments, and upload medical documents. Doctors manage their profile, availability, and appointments. Admins approve doctors and monitor the platform.

## Features

- **Patients:** register/login, browse & search doctors, book appointments, view appointment history, upload reports/prescriptions.
- **Doctors:** register (pending admin approval), manage profile & availability, view/confirm/complete appointments.
- **Admins:** approve or reject doctor registrations, activate/deactivate user accounts, view platform-wide statistics.
- **Security:** JWT authentication, bcrypt password hashing, role-based access control, request validation, Helmet security headers.
- **File uploads:** secure document upload (PDF/DOC/JPG/PNG) via Multer with type & size restrictions.

## Project Structure

```
book-a-doctor-app/
├── backend/                 # Express + MongoDB API
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/          # auth, roles, upload, error handling
│   ├── models/               # User, Doctor, Appointment
│   ├── routes/
│   ├── utils/                 # JWT helper, admin seed script
│   ├── uploads/               # uploaded documents (gitignored)
│   ├── server.js
│   └── package.json
├── frontend/                 # React + Bootstrap SPA
│   ├── public/
│   ├── src/
│   │   ├── api/axios.js       # axios instance with JWT interceptor
│   │   ├── context/AuthContext.js
│   │   ├── components/         # Navbar, DoctorCard, AppointmentList, PrivateRoute, Loader
│   │   └── pages/               # Home, Login, Register, DoctorList, DoctorProfile,
│   │                             # MyAppointments, DoctorDashboard, AdminDashboard, NotFound
│   └── package.json
└── README.md
```

## 1. Prerequisites

- Node.js v16 or higher and npm
- MongoDB (local install or a MongoDB Atlas cluster)
- Git

## 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env and set MONGO_URI, JWT_SECRET, etc.
npm run dev          # starts the API with nodemon on http://localhost:5000
```

Seed an initial admin account (email/password printed to console, change it after first login):

```bash
npm run seed
```

## 3. Frontend Setup

```bash
cd frontend
npm install
npm start             # starts the React app on http://localhost:3000
```

The frontend is preconfigured (via the `proxy` field in `package.json`) to forward API calls to `http://localhost:5000`.

## 4. Environment Variables (backend/.env)

| Variable | Description |
|---|---|
| `PORT` | API server port (default 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWTs — use a long random string |
| `JWT_EXPIRES_IN` | Token expiry, e.g. `7d` |
| `CLIENT_URL` | Frontend origin, for CORS |
| `MAX_UPLOAD_SIZE_MB` | Max file upload size in MB |

## 5. Key API Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register as patient or doctor |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| GET | `/api/auth/me` | Private | Get current user profile |
| GET | `/api/doctors` | Public | Browse/search approved doctors |
| GET | `/api/doctors/:id` | Public | View doctor profile |
| PUT | `/api/doctors/me` | Doctor | Update own profile |
| POST | `/api/appointments` | Patient | Book an appointment |
| GET | `/api/appointments/my` | Private | List own appointments |
| PUT | `/api/appointments/:id` | Doctor/Admin/Patient | Update status/notes |
| POST | `/api/appointments/:id/documents` | Private | Upload a document |
| GET | `/api/admin/doctors/pending` | Admin | List doctors awaiting approval |
| PUT | `/api/admin/doctors/:id/approve` | Admin | Approve/reject a doctor |
| GET | `/api/admin/stats` | Admin | Platform statistics |

## 6. Testing

- Use **Postman** (or any REST client) to exercise the API endpoints above.
- Verify role-based access by attempting doctor/admin-only routes with a patient token (should return `403`).
- Test file uploads with valid and invalid file types/sizes to confirm validation.

## 7. Notes on Production Deployment

- Set `NODE_ENV=production` and use a strong, unique `JWT_SECRET`.
- Serve the React build (`npm run build` in `frontend/`) via a static host or behind the same reverse proxy as the API.
- Use MongoDB Atlas (or a managed MongoDB instance) rather than a local database.
- Store uploaded files on persistent/cloud storage (e.g. S3) if deploying to an ephemeral filesystem.

## License

This project is provided as a learning/reference scaffold for building a full-stack MERN healthcare booking application.
