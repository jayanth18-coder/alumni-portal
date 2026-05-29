# Alumni Portal v2

## Structure
```
alumni-portal-v2/
├── django_backend/   Django + DRF + SQLite (port 8000)
├── backend/          Express + Drizzle + PostgreSQL (port 8080) [legacy]
└── frontend/         React + Vite + Bootstrap (port 3000)
```

## Setup

### Django Backend (new)
```bash
cd django_backend
python manage.py migrate
python api/seed.py     # seed demo data
python manage.py runserver  # starts on http://localhost:8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev            # starts on http://localhost:3000
```

## Demo Accounts
| Role    | Email                        | Password    |
|---------|------------------------------|-------------|
| Admin   | admin@alumniportal.com       | admin123    |
| Alumni  | sarah.johnson@alumni.com     | password123 |
| Student | alex.martinez@student.com    | password123 |
