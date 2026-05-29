# EWAP — Project Documentation

## Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Authentication Flow](#authentication-flow)
4. [User Roles & Permissions](#user-roles--permissions)
5. [Frontend Structure](#frontend-structure)
6. [Backend Structure](#backend-structure)
7. [Database Schema](#database-schema)
8. [API Flow](#api-flow)
9. [Page-by-Page Walkthrough](#page-by-page-walkthrough)
10. [Data Flow Diagram](#data-flow-diagram)

---

## Overview

EWAP (Alumni Portal) is a full-stack web application that bridges the gap between current students and alumni. It enables:

- Students to discover alumni, browse job postings, attend events, and send direct messages
- Alumni to share job opportunities, update their professional profile, and mentor students
- Admins to manage users, approve alumni registrations, and oversee all content

---

## Architecture

```
Browser (React SPA)
       │
       │  HTTP requests via fetch()
       │  Authorization: Bearer <JWT>
       ▼
Vite Dev Server (port 3000)
       │
       │  Proxy: /api → localhost:8000
       ▼
Django REST Framework (port 8000)
       │
       │  ORM queries
       ▼
SQLite Database (backend/db.sqlite3)
```

The frontend never talks directly to the database. All data goes through the Django REST API. The Vite dev server proxies all `/api/*` requests to Django, so the frontend just calls `/api/...` without worrying about CORS in development.

---

## Authentication Flow

### Registration

```
User fills Register form
        │
        ▼
POST /api/auth/register
  { firstName, lastName, email, password, role }
        │
        ▼
Django creates User record
  - role = "student"  → status = "approved"
  - role = "alumni"   → status = "pending" (needs admin approval)
        │
        ▼
Creates profile record (AlumniProfile or StudentProfile)
        │
        ▼
Returns { token, user }
        │
        ▼
Frontend stores token in localStorage
Frontend stores user object in sessionStorage
Redirects to role-based dashboard
```

### Login

```
User fills Login form
        │
        ▼
POST /api/auth/login
  { email, password }
        │
        ▼
Django verifies password hash (bcrypt via Django's check_password)
        │
        ▼
Returns { token, user }
        │
        ▼
Frontend stores token → localStorage
Frontend stores user → sessionStorage
Redirects based on role:
  admin   → /dashboard/admin
  alumni  → /dashboard/alumni
  student → /dashboard/student
```

### Token Usage

Every subsequent API request includes the token:

```
GET /api/alumni/
Headers:
  Authorization: Bearer eyJhbGci...
```

Django's `JWTAuthentication` middleware validates the token on every protected route. The token contains `userId`, `role`, and `email` as claims and expires after 7 days.

### Session Persistence

On page refresh, `useAuth.js` reads the user object from `sessionStorage`. If found, the user stays logged in without re-fetching. The token in `localStorage` is used for API calls.

---

## User Roles & Permissions

| Feature | Student | Alumni | Admin |
|---------|---------|--------|-------|
| Browse alumni directory | ✓ | ✓ | ✓ |
| View alumni profile | ✓ | ✓ | ✓ |
| Send messages | ✓ | ✓ | ✓ |
| View jobs | ✓ | ✓ | ✓ |
| Post jobs | ✗ | ✓ | ✓ |
| Delete own jobs | ✗ | ✓ | ✓ |
| Delete any job | ✗ | ✗ | ✓ |
| View events | ✓ | ✓ | ✓ |
| Create/edit/delete events | ✗ | ✗ | ✓ |
| Update own profile | ✓ | ✓ | ✗ |
| Approve/reject alumni | ✗ | ✗ | ✓ |
| Manage all users | ✗ | ✗ | ✓ |
| View admin dashboard | ✗ | ✗ | ✓ |

### Alumni Approval Flow

When an alumni registers, their account status is set to `pending`. They can log in but see a "pending approval" banner. An admin must approve them before their profile appears in the alumni directory.

```
Alumni registers
      │
      ▼
status = "pending"
      │
      ▼
Admin sees pending count on dashboard
      │
      ├── Approve → status = "approved"
      │             Notification sent to alumni
      │
      └── Reject  → status = "rejected"
                    Notification sent to alumni
```

---

## Frontend Structure

### Entry Point

```
index.html
  └── src/main.jsx          Mounts React app to #root
        └── src/App.jsx     Defines all routes using wouter
```

### Routing (App.jsx)

All routes are defined in `App.jsx` using `wouter`'s `Switch` and `Route`:

```
/                     → redirect to /login
/login                → Login page
/register             → Register page
/dashboard/student    → StudentDashboard
/dashboard/alumni     → AlumniDashboard
/dashboard/admin      → AdminDashboard
/alumni               → AlumniDirectory
/alumni/:id           → AlumniProfile
/profile              → MyProfile
/jobs                 → Jobs
/messages             → Messages
/events               → Events
/admin/users          → AdminUsers
/admin/jobs           → AdminJobs
/admin/events         → AdminEvents
/admin/alumni/add     → AdminAddAlumni
```

### Layout Component

Every authenticated page wraps its content in `<Layout allowedRoles={[...]}>`. Layout handles:

- Rendering the sidebar navigation based on user role
- Redirecting unauthenticated users to `/login`
- Redirecting users who access a page outside their role
- Showing the "pending approval" banner for alumni with pending status
- Displaying the top bar with current page title and user avatar

### API Client (src/lib/api.js)

A thin wrapper around `fetch`:

```js
api.get('/alumni/')           // GET  /api/alumni/
api.post('/jobs/', data)      // POST /api/jobs/
api.put('/profile', data)     // PUT  /api/profile
api.delete('/jobs/5')         // DELETE /api/jobs/5
```

Automatically attaches the `Authorization: Bearer <token>` header from `localStorage`. Throws an error with the server's error message if the response is not OK.

### Auth Hook (src/hooks/useAuth.js)

`useAuth()` is used across all pages and the Layout component. It provides:

- `user` — the current user object (or null)
- `isAuthenticated` — boolean
- `isInitialized` — true once sessionStorage has been checked (prevents flash of login page)
- `login(email, password)` — calls the API, stores token and user, redirects
- `loginWithData(token, user)` — used after registration
- `logout()` — clears storage, redirects to login

---

## Backend Structure

### Django Project Layout

```
backend/
├── manage.py
├── db.sqlite3
├── django_backend/         Project package
│   ├── settings.py         DB, installed apps, JWT config, CORS
│   └── urls.py             Mounts api/ URLs
└── api/                    Main app
    ├── models.py           All database models
    ├── views.py            All API view classes
    ├── serializers.py      DRF serializers
    ├── urls.py             URL patterns
    ├── permissions.py      IsAdmin, IsAlumniOrAdmin
    └── seed.py             Demo data script
```

### Settings highlights (settings.py)

- `AUTH_USER_MODEL = "api.User"` — custom user model
- `DEFAULT_AUTHENTICATION_CLASSES` — JWT authentication
- `CORS_ALLOW_ALL_ORIGINS = True` — open CORS for development
- `ACCESS_TOKEN_LIFETIME = timedelta(days=7)` — tokens last 7 days
- Database: SQLite at `BASE_DIR / "db.sqlite3"`

### Views Pattern

All views are class-based `APIView` subclasses. Each view handles one or more HTTP methods:

```python
class JobListView(APIView):
    def get(self, request):   # list jobs
    def post(self, request):  # create job (alumni/admin only)

class JobDetailView(APIView):
    def delete(self, request, pk):  # delete job
```

Permission checks are done inline using `request.user.role`.

---

## Database Schema

### Users table

| Column | Type | Notes |
|--------|------|-------|
| id | integer | Primary key |
| email | text | Unique |
| password | text | Hashed by Django |
| first_name | text | |
| last_name | text | |
| role | enum | student / alumni / admin |
| status | enum | pending / approved / rejected |
| created_at | datetime | |
| updated_at | datetime | |

### AlumniProfile table

One-to-one with User (alumni only). Stores: company, role, location, bio, experience, linkedin_url, graduation_year, department, skills (JSON string).

### StudentProfile table

One-to-one with User (students only). Stores: course, department, year, bio, interests (JSON string).

### Jobs table

| Column | Notes |
|--------|-------|
| posted_by | FK → User |
| type | job / internship |
| is_active | boolean |

### Messages table

| Column | Notes |
|--------|-------|
| sender | FK → User |
| receiver | FK → User |
| is_read | boolean |

### Events table

| Column | Notes |
|--------|-------|
| created_by | FK → User (admin) |
| event_date | datetime |

### Notifications table

Created automatically when admin approves or rejects an alumni account. Stores: title, message, type (info/success/error), is_read.

---

## API Flow

### Fetching Alumni Directory

```
AlumniDirectory.jsx mounts
        │
        ▼
useEffect → api.get('/alumni/?search=&company=&location=')
        │
        ▼
Django AlumniListView.get()
  - Filters: role=alumni, status=approved
  - Applies search/company/location query params
  - Paginates (default 12 per page)
        │
        ▼
Returns { alumni: [...], total, page, limit }
        │
        ▼
setAlumni(r.alumni) → renders cards
```

### Posting a Job

```
Alumni clicks "Post Opportunity"
        │
        ▼
Fills form → submits
        │
        ▼
api.post('/jobs/', { title, company, type, description, ... })
        │
        ▼
Django JobListView.post()
  - Checks request.user.role in ("alumni", "admin")
  - Creates Job record with posted_by = request.user
        │
        ▼
Returns created job object
        │
        ▼
load() called → refreshes job list
```

### Messaging Flow

```
User opens Messages page
        │
        ▼
api.get('/messages/') → returns conversation list
  (grouped by other user, with last message + unread count)
        │
        ▼
User clicks a conversation
        │
        ▼
api.get('/messages/:userId')
  - Marks all messages from that user as is_read=True
  - Returns full thread ordered by created_at
        │
        ▼
User types and sends
        │
        ▼
api.post('/messages/', { receiverId, content })
  - Creates Message record
        │
        ▼
Thread and conversation list refresh
```

### Admin Approval Flow

```
Admin opens dashboard
        │
        ▼
api.get('/admin/stats')
  - Returns counts + recentRegistrations
        │
        ▼
Admin clicks Approve on a pending alumni
        │
        ▼
api.put('/admin/users/:id/approve', {})
        │
        ▼
Django AdminUserApproveView.put()
  - Sets user.status = "approved"
  - Creates Notification for that user
        │
        ▼
Stats reload → pending count decreases
```

---

## Page-by-Page Walkthrough

### Login (/login)

- Split layout: dark abstract left panel, white form right panel
- "Try a demo ▼" button reveals a dropdown of pre-seeded accounts
- On submit: calls `login(email, password)` from `useAuth`
- On success: stores token + user, redirects to role dashboard
- On failure: shows toast error

### Register (/register)

- Simple form: first name, last name, email, password, role selector
- Calls `POST /api/auth/register`
- Alumni accounts start as `pending`, students as `approved`
- On success: calls `loginWithData` to log in immediately

### Student Dashboard (/dashboard/student)

- Fetches jobs, events, and alumni count in parallel on mount
- Shows 3 stat cards linking to respective pages
- Shows 3 recent jobs and 3 upcoming events as previews

### Alumni Dashboard (/dashboard/alumni)

- Fetches own alumni profile (to show approval status)
- Fetches jobs to count how many the alumni has posted
- Shows profile status badge and job count
- Links to profile, jobs, messages, events

### Admin Dashboard (/dashboard/admin)

- Fetches `/admin/stats` for counts and recent registrations
- Shows 5 stat cards
- Table of recent registrations with approve/reject buttons for pending alumni

### Alumni Directory (/alumni)

- Search by name/keyword, filter by company and location
- Debounced via `useEffect` dependency on filter state
- Cards show avatar initials, role, company, location, top 3 skills

### Alumni Profile (/alumni/:id)

- Fetches profile by user ID from URL param
- Shows full profile: bio, skills, location, graduation year, experience
- "Send Message" button opens a modal that posts to `/messages/`

### My Profile (/profile)

- Alumni: loads from `/alumni/profile`, saves to `PUT /alumni/profile`
- Student: loads from `/students/profile`, saves to `PUT /students/profile`
- Skills/interests stored as comma-separated input, sent as array

### Jobs (/jobs)

- Fetches jobs with search and type filters
- Alumni/admin see "Post Opportunity" button
- "Apply Now" button toggles to "Applied ✓" (UI state only)
- Own jobs and admin see a "Delete" button

### Events (/events)

- Fetches all events ordered by date
- "Register Interest" button toggles to "Registered ✓" (UI state only)

### Messages (/messages)

- Left panel: conversation list with unread badge
- Right panel: message thread
- "New Message" button opens modal with user picker (fetched from `/users/`)
- Sends via `POST /messages/`, refreshes thread and conversation list

### Admin Users (/admin/users)

- Full user table with approve, reject, delete actions
- "Add Alumni" button links to `/admin/alumni/add`

### Admin Jobs (/admin/jobs)

- Lists all active jobs with delete capability

### Admin Events (/admin/events)

- Full CRUD: create, edit (inline form), delete events

### Admin Add Alumni (/admin/alumni/add)

- Registers a new alumni account via `POST /auth/register`
- Account starts as `pending`, admin can then approve from Users page

---

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────┐
│                     BROWSER                         │
│                                                     │
│  ┌──────────┐    useAuth()     ┌─────────────────┐  │
│  │  Login   │ ──────────────▶ │  sessionStorage  │  │
│  │  Page    │                 │  localStorage    │  │
│  └──────────┘                 └─────────────────┘  │
│                                        │            │
│  ┌──────────────────────────────────────────────┐   │
│  │              React Pages                     │   │
│  │  useEffect → api.get/post/put/delete()       │   │
│  └──────────────────────┬───────────────────────┘   │
│                         │ fetch('/api/...')          │
└─────────────────────────┼───────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────┐
│              Vite Dev Server (port 3000)             │
│              proxy: /api → localhost:8000            │
└─────────────────────────┬───────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────┐
│           Django REST Framework (port 8000)          │
│                                                     │
│  JWTAuthentication → validates Bearer token         │
│                                                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────┐  │
│  │  auth/   │  │  alumni/ │  │  admin/          │  │
│  │  views   │  │  views   │  │  views           │  │
│  └────┬─────┘  └────┬─────┘  └────────┬─────────┘  │
│       │             │                 │             │
│  ┌────▼─────────────▼─────────────────▼──────────┐  │
│  │              Django ORM                        │  │
│  └────────────────────┬───────────────────────────┘  │
└───────────────────────┼─────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────┐
│              SQLite (db.sqlite3)                    │
│                                                     │
│  users │ alumni_profiles │ student_profiles         │
│  jobs  │ messages        │ events │ notifications   │
└─────────────────────────────────────────────────────┘
```
