# Medicare Connect Prototype

Medicare Connect is a role-based, AI-enabled healthcare management prototype that streamlines collaboration between patients, doctors, lab technicians, and administrators. The platform unifies scheduling, medical records, and AI-powered insights delivered through the Google Gemini API.

## Monorepo Layout

| Path        | Description                                |
|-------------|--------------------------------------------|
| `backend/`  | Django REST API powering auth, scheduling, reports, and Gemini integration |
| `frontend/` | React + Vite single-page application with role-aware dashboards |
| `docs/`     | Space reserved for design assets and future documentation |

## Prerequisites

- **Python 3.11+**
- **Node.js 18+** and **npm**
- **PostgreSQL 14+** (local instance; alternative SQLite fallback available for quick demos)
- **Gemini API Key** with access to Gemini 2.0 Flash or newer

## Backend Setup (`backend/`)

1. Create a virtual environment and install dependencies:
   ```bash
   cd backend
   python3 -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   ```

2. Configure environment variables:
   ```bash
   cp config/example.env .env
   # update the values inside .env
   ```

3. Apply migrations and create a superuser:
   ```bash
   python manage.py migrate
   python manage.py createsuperuser
   ```

4. Run the development server (defaults to `http://localhost:8000`):
   ```bash
   python manage.py runserver
   ```

### Key Backend Features

- Custom `User` model with roles: Patient, Doctor, Lab Technician, Admin
- JWT authentication (`/api/accounts/auth/token/`)
- Appointment management with conflict detection and doctor notes
- Lab report uploads with verification workflow and access auditing
- Gemini AI insights endpoint for multimodal analysis (`/api/ai/analyze/`)
- Administrative audit logging and overview dashboards
- Swagger & ReDoc documentation: `http://localhost:8000/api/docs/`

## Frontend Setup (`frontend/`)

1. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```

2. Configure environment variables:
   ```bash
   cp env.example .env
   ```

3. Start the development server (defaults to `http://localhost:5173`):
   ```bash
   npm run dev
   ```

### Key Frontend Features

- Role-aware layout with dedicated patient, doctor, lab, and admin dashboards
- Secure authentication flow tied to JWT bearer tokens
- Appointment booking (patients), schedule management (doctors), and notes
- Report uploads, verification, and AI summary surfacing
- Gemini assistant UI for requesting and reviewing AI-generated explanations
- Administrative views for user management and audit trails

## Development Notes

- **Database**: The project is configured for PostgreSQL by default. For rapid prototyping, set `DB_ENGINE=django.db.backends.sqlite3` in `.env` and omit other DB settings.
- **Media files**: Uploaded reports are stored under `backend/media/`. Keep this directory out of version control.
- **AI Integration**: Set `GEMINI_API_KEY` and optionally override `GEMINI_API_ENDPOINT` in `.env`. The prototype calls the REST endpoint directly with base64-encoded file payloads.
- **Testing**: Unit tests scaffolds are in place (Django + Vitest). Add coverage as features mature.
- **Linting**: Run `npm run build` for the React app and `python manage.py check` for Django system checks.

## Roadmap Ideas

- Doctor approval workflow for AI insights before patient visibility
- File tagging + structured metadata for reports
- Messaging/notifications and multi-language text support
- Deployment automation with Docker Compose

---
Prototype built with ❤ as the foundation for an AI-driven healthcare experience.

