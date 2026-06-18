# 🌸 CycleTrack — Menstrual Cycle Tracker

A full-stack web application to track menstrual cycles, predict next periods, and log daily moods.

> ⚠️ **Disclaimer:** This application is for informational purposes only and is not a medical diagnosis tool. Always consult a healthcare professional for medical advice.

---

## Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | React + Vite + Tailwind CSS + React Router |
| Backend    | Node.js + Express.js                    |
| Database   | MongoDB Atlas                           |
| Auth       | JWT + bcrypt                            |
| Charts     | Recharts                                |
| Icons      | Lucide React                            |

---

## Features

- 🔐 **Auth** — Register, login, JWT-protected routes, logout
- 🩸 **Period Tracking** — Log start/end dates, flow level, symptoms, pain level, notes (full CRUD)
- 🔮 **Predictions** — Next cycle prediction using average of last 3-6 cycles with confidence level
- 😊 **Mood Board** — Log daily moods & journal entries, view mood trends chart
- 🌙 **Dark Mode** — System-aware dark/light toggle
- 📱 **Responsive** — Mobile-first design

---

## Project Structure

```
Period Tracker/
├── backend/
│   ├── config/         # MongoDB connection
│   ├── controllers/    # Route handlers
│   ├── middleware/     # JWT auth middleware
│   ├── models/         # Mongoose schemas
│   ├── routes/         # Express routers
│   ├── utils/          # Token generation, prediction logic
│   └── server.js
└── frontend/
    └── src/
        ├── components/ # Reusable UI components
        ├── context/    # Auth & Theme context
        ├── hooks/      # Custom hooks
        ├── pages/      # Route-level pages
        └── services/   # Axios API calls
```

---

## Getting Started

### 1. Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env`:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/periodtracker
JWT_SECRET=your_super_secret_key
PORT=5000
```

```bash
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 3. MongoDB Atlas

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a database user and whitelist your IP
3. Copy the connection string into `backend/.env`

---

## API Endpoints

### Auth
| Method | Route               | Description       |
|--------|---------------------|-------------------|
| POST   | /api/auth/register  | Register user     |
| POST   | /api/auth/login     | Login user        |
| GET    | /api/auth/profile   | Get user profile  |

### Cycles (Protected)
| Method | Route            | Description          |
|--------|------------------|----------------------|
| GET    | /api/cycles      | Get all cycles + prediction |
| POST   | /api/cycles      | Create cycle entry   |
| PUT    | /api/cycles/:id  | Update cycle entry   |
| DELETE | /api/cycles/:id  | Delete cycle entry   |

### Moods (Protected)
| Method | Route           | Description         |
|--------|-----------------|---------------------|
| GET    | /api/moods      | Get all moods       |
| POST   | /api/moods      | Create mood entry   |
| PUT    | /api/moods/:id  | Update mood entry   |
| DELETE | /api/moods/:id  | Delete mood entry   |
