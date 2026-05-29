# Django Backend Setup

## Installation

1. Navigate to the backend directory:
   ```bash
   cd alumni-portal-v2/backend
   ```

2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Run database migrations:
   ```bash
   python manage.py migrate
   ```

4. Create a superuser (optional, for Django admin):
   ```bash
   python manage.py createsuperuser
   ```

5. Seed demo data:
   ```bash
   python api/seed.py
   ```

6. Start the Django development server:
   ```bash
   python manage.py runserver
   ```

The API will be available at `http://localhost:8000/api/`

## Demo Accounts

After running the seed script, you can use these demo accounts:

| Role    | Email                        | Password    |
|---------|------------------------------|-------------|
| Admin   | admin@alumniportal.com       | admin123    |
| Alumni  | sarah.johnson@alumni.com     | password123 |
| Student | alex.martinez@student.com    | password123 |

## Django Admin

Access the Django admin interface at `http://localhost:8000/admin/` using the superuser credentials you created.