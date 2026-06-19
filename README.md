# CareSync - Healthcare Appointment System

CareSync is a full-stack Healthcare Appointment Booking System built using a React (Vite + MUI) frontend and a Python Flask backend, supporting MySQL or SQLite databases. It manages appointment bookings across 3 roles: Patients, Doctors, and System Administrators.

---

## 🏗️ Folder Structure

```text
healthcare-appointment-system/
│
├── backend/
│   ├── app/
│   │   ├── config/      # Environment settings
│   │   ├── middleware/  # JWT & RBAC guards
│   │   ├── models/      # SQLAlchemy ORM models
│   │   ├── routes/      # Blueprints (auth, doctors, patients, appointments, admin)
│   │   ├── services/    # Business services (email, files)
│   │   └── utils/       # Validators, logs audit
│   ├── app.py           # Application entry point
│   ├── requirements.txt # Python packages
│   └── Dockerfile       # Backend container definition
│
├── database/
│   ├── schema.sql       # MySQL schema
│   └── seed.sql         # Sample database seeds
│
├── frontend/
│   ├── package.json
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── components/  # Shared layouts, tables, cards
│       ├── context/     # Auth state context
│       ├── pages/       # Patient, Doctor, and Admin page views
│       ├── routes/      # App routing guards
│       └── theme/       # Custom MUI Theme
│
└── docker-compose.yml   # Multi-container orchestrator
```

---

## 🚀 Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+ & npm 9+
- MySQL Server (optional — defaults to SQLite if `USE_SQLITE=true` in `backend/.env`)

---

### Method A: Manual Setup (Easiest for Local Dev)

#### 1. Setup Backend
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows (PowerShell):
   .\venv\Scripts\Activate.ps1
   # On Linux/macOS:
   source venv/bin/activate
   ```
3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Verify or modify the `backend/.env` file. By default, it runs with an in-memory/local **SQLite database** (`USE_SQLITE=true`) so you don't need MySQL running.
5. Start the backend server:
   ```bash
   python app.py
   ```
   The backend API will run at `http://localhost:5000` and automatically create/seed `healthcare.db`.

---

#### 2. Setup Frontend
1. Open a second terminal window and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Set path variables if `npm` is not in your current system path (specifically for Windows environments where node is located in Program Files):
   ```powershell
   # In PowerShell, you can temporarily append it to PATH:
   $env:PATH += ";C:\Program Files\nodejs"
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the frontend developer server:
   ```bash
   npm run dev
   ```
   The frontend UI will run at `http://localhost:5173`. Open it in your browser!

---

### Method B: Docker Compose Setup (Production Ready)

If you have Docker Desktop running:
1. From the project root, build and run the services:
   ```bash
   docker-compose up --build
   ```
2. This starts:
   - **MySQL** on port `3306` (automatically runs schema & seeds).
   - **Flask API** on port `5000`.

---

## 🔑 Default Login Credentials

All seeded account passwords are set to simple development keys for testing:

| Role | Username / Email | Password |
|------|------------------|----------|
| **System Administrator** | `admin@healthcare.com` | `admin123` |
| **Cardiology Doctor** | `sarah.johnson@healthcare.com` | `doctor123` |
| **Dermatology Doctor** | `michael.chen@healthcare.com` | `doctor123` |
| **Patient Account** | `alice.brown@email.com` | `patient123` |
| **Patient Account** | `bob.martinez@email.com` | `patient123` |

---

## 📑 API Specifications & Swagger Documentation

Once the backend is running, verify Swagger API documentation at:
🔗 `http://localhost:5000/api/docs/`
