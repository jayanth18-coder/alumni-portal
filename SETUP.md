# Alumni Portal Setup Guide

This guide will help you set up and run the Alumni Portal project locally.

## Prerequisites

- Python 3.8 or higher
- Node.js 16 or higher
- npm or yarn

## Quick Start

### 1. Backend Setup (Django)

```bash
cd alumni-portal-v2/backend

# Install Python dependencies
pip install -r requirements.txt

# Run database migrations
python manage.py migrate

# Create superuser (optional)
python manage.py createsuperuser

# Seed demo data
python api/seed.py

# Start Django development server
python manage.py runserver
```

The backend API will be available at `http://localhost:8000`

### 2. Frontend Setup (React)

```bash
cd alumni-portal-v2/frontend

# Install Node.js dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at `http://localhost:3000`

## Project Structure

```
alumni-portal-v2/
├── backend/           # Django + DRF + SQLite (port 8000)
│   ├── django_backend/ # Django project
│   ├── api/           # Django app with models, views, serializers
│   └── requirements.txt
├── frontend/          # React + Vite + Bootstrap (port 3000)
│   ├── src/          # React components and logic
│   ├── package.json  # Frontend dependencies
│   └── vite.config.js
└── README.md         # Project documentation
```

## Demo Accounts

After running the seed script, you can use these demo accounts:

| Role    | Email                        | Password    |
|---------|------------------------------|-------------|
| Admin   | admin@alumniportal.com       | admin123    |
| Alumni  | sarah.johnson@alumni.com     | password123 |
| Student | alex.martinez@student.com    | password123 |

## Troubleshooting

### Common Issues

1. **Port already in use**: Make sure ports 8000 and 3000 are not being used by other applications.

2. **Missing dependencies**: Ensure you've installed both Python and Node.js dependencies in their respective directories.

3. **CORS errors**: The backend is configured to allow all origins in development mode.

4. **Database issues**: If you encounter database errors, try deleting the `db.sqlite3` file and running migrations again.

### Getting Help

If you encounter issues:
1. Check the console logs in both the Django server and browser console
2. Verify that both servers are running
3. Ensure the proxy configuration in `vite.config.js` is correct