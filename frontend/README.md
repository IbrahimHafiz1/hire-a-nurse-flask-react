# Hire a Nurse – Full Stack Application

A full-stack web application built with Flask (Python) on the backend and React on the frontend.  
Patients can browse and book nurses, while nurses manage their profiles, availability, and bookings.

---

## Tech Stack

### Backend
- Python 3.8+
- Flask
- Flask-JWT-Extended
- SQLAlchemy
- SQLite (default)

### Frontend
- React
- Material UI (MUI)
- Axios
- React Router

---

# Setup Instructions

This guide explains how to run both the backend (Flask) and frontend (React).

---

# Backend Setup (Flask API)

## 1. Navigate to the backend folder
```
cd backend
```

## 2. Create a virtual environment

Windows:
```
python -m venv venv
venv\Scripts\activate
```

Mac/Linux:
```
python3 -m venv venv
source venv/bin/activate
```

## 3. Install dependencies
```
pip install -r requirements.txt
```

If no requirements file is present, generate one:
```
pip freeze > requirements.txt
```

## 4. Run the backend
```
python app.py
```

The API will run at:
```
http://127.0.0.1:5000
```

---

# Frontend Setup (React)

## 1. Navigate to the frontend folder
```
cd frontend
```

## 2. Install dependencies
```
npm install
```

## 3. Start the development server
```
npm start
```

The frontend will run at:
```
http://localhost:3000
```

---

# API Connection

The frontend communicates with the backend using:
```
const BASE_URL = "http://127.0.0.1:5000";
```

Located in:
`frontend/src/utils/api.js`

---

# Project Structure

```
hire-a-nurse/
│
├── backend/
│   ├── app.py
│   ├── routes/
│   ├── models/
│   ├── extensions.py
│   ├── requirements.txt
│
└── frontend/
    ├── src/
    ├── public/
    ├── package.json
```

---

# Testing the API

Example:
```
curl http://127.0.0.1:5000/api/health
```

---

# User Roles

## Patient
- Browse nurses
- View nurse profiles
- Book time slots
- Manage appointments

## Nurse
- Complete nurse profile
- Set availability slots
- Handle booking requests
- Manage appointments

---

# Running the Full Application

Terminal 1 (Backend):
```
cd backend
venv\Scripts\activate   # or source venv/bin/activate
python app.py
```

Terminal 2 (Frontend):
```
cd frontend
npm start
```

Open in browser:
```
http://localhost:3000
```
