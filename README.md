# 🏥 CareSync – Healthcare Appointment Management System

CareSync is a modern full-stack Healthcare Appointment Management System designed to streamline interactions between patients, doctors, and administrators. The platform enables secure appointment scheduling, doctor management, patient record handling, and administrative oversight through an intuitive web interface.

Built using **React (Vite + Material UI)** for the frontend and **Python Flask** for the backend, CareSync supports both **MySQL** and **SQLite** databases, making it suitable for development, academic projects, and healthcare management demonstrations.

---

## ✨ Features

### 👨‍⚕️ Doctor Module

* Secure doctor authentication
* Manage appointment schedules
* View patient appointment requests
* Update appointment status
* Access patient information

### 🧑‍🤝‍🧑 Patient Module

* User registration and login
* Search available doctors
* Book appointments online
* View appointment history
* Manage personal profile information

### 👨‍💼 Administrator Module

* Manage doctors and patients
* Monitor appointment activities
* System-wide user management
* Database administration and reporting

### 🔒 Security Features

* JWT-based authentication
* Role-Based Access Control (RBAC)
* Secure password storage
* Protected API endpoints
* Environment-based configuration

---

## 🛠️ Technology Stack

### Frontend

* React.js
* Vite
* Material UI (MUI)
* React Router
* Axios

### Backend

* Python Flask
* SQLAlchemy ORM
* JWT Authentication
* Flask Blueprints

### Database

* MySQL
* SQLite

### DevOps & Deployment

* Docker
* Docker Compose
* Git & GitHub

---

## 📂 Project Structure

```text
healthcare-appointment-system/
│
├── backend/
│   ├── app/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   │
│   ├── app.py
│   ├── requirements.txt
│   └── Dockerfile
│
├── database/
│   ├── schema.sql
│   └── seed.sql
│
├── frontend/
│   ├── src/
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## 🚀 Installation & Setup

### Prerequisites

* Python 3.10+
* Node.js 18+
* npm 9+
* MySQL (Optional)
* Docker (Optional)

---

## Backend Setup

```bash
cd backend

python -m venv venv

# Windows
venv\Scripts\activate

# Linux/macOS
source venv/bin/activate

pip install -r requirements.txt

python app.py
```

Backend Server:

```text
http://localhost:5000
```

---

## Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

Frontend Server:

```text
http://localhost:5173
```

---

## 🐳 Docker Deployment

Run the entire application using Docker Compose:

```bash
docker-compose up --build
```

Services:

| Service        | Port |
| -------------- | ---- |
| Frontend       | 5173 |
| Backend API    | 5000 |
| MySQL Database | 3306 |

---

## 🔑 Demo Credentials

| Role          | Email                                                               | Password   |
| ------------- | ------------------------------------------------------------------- | ---------- |
| Administrator | [admin@healthcare.com](mailto:admin@healthcare.com)                 | admin123   |
| Doctor        | [sarah.johnson@healthcare.com](mailto:sarah.johnson@healthcare.com) | doctor123  |
| Doctor        | [michael.chen@healthcare.com](mailto:michael.chen@healthcare.com)   | doctor123  |
| Patient       | [alice.brown@email.com](mailto:alice.brown@email.com)               | patient123 |
| Patient       | [bob.martinez@email.com](mailto:bob.martinez@email.com)             | patient123 |

---

## 📖 API Documentation

After starting the backend server, Swagger API documentation can be accessed at:

```text
http://localhost:5000/api/docs/
```

---

## 📸 Screenshots

Add screenshots of:

* Login Page
* Patient Dashboard
* Doctor Dashboard
* Appointment Booking Page
* Admin Dashboard

---

## 🎯 Future Enhancements

* Email Notifications
* SMS Appointment Reminders
* Video Consultation Integration
* Online Payment Gateway
* Medical Report Uploads
* AI-based Appointment Recommendations

---

## 👨‍💻 Author

**Snehamsa Shetty**

GitHub: https://github.com/hamsa1432

---

## 📄 License

This project is developed for educational and academic purposes. Feel free to use and modify it for learning and research.
