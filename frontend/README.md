# React Frontend Setup

## Installation

1. Navigate to the frontend directory:
   ```bash
   cd alumni-portal-v2/frontend
   ```

2. Install Node.js dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

The frontend will be available at `http://localhost:3000`

## Configuration

The frontend is configured to proxy API requests to the Django backend running on `http://localhost:8000`. This is configured in `vite.config.js`.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Demo Accounts

Use these demo accounts to test the application:

| Role    | Email                        | Password    |
|---------|------------------------------|-------------|
| Admin   | admin@alumniportal.com       | admin123    |
| Alumni  | sarah.johnson@alumni.com     | password123 |
| Student | alex.martinez@student.com    | password123 |