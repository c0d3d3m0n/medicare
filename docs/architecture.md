# System Architecture Overview

## High-Level Components

```
+----------------------+        +---------------------+
|  React Frontend      | <----> |  Django REST API    |
|  (Vite, React Query) |        |  (DRF, Simple JWT)  |
+----------------------+        +---------------------+
             |                            |
             v                            v
    Browser Storage           PostgreSQL (primary datastore)
             |
             v
        Gemini API (HTTP)  <--- AI Assistant Service Wrapper
```

### Frontend
- **Routing & Layout**: React Router with role-based routes and layouts.
- **State Management**: React Query for asynchronous data fetching, React Context for auth.
- **UI**: Lightweight utility components (Card, StatTile, etc.) with custom CSS.

### Backend
- **Authentication**: Custom `User` model with role field + JWT (`djangorestframework-simplejwt`).
- **Domain Apps**:
  - `accounts`: registration, auth, profile management, doctor directory
  - `appointments`: scheduling, conflict detection, doctor notes
  - `records`: medical reports, verification, access logging
  - `ai_assistant`: Gemini integration, AI insight storage
  - `administration`: audit logging, system overview API
- **Integrations**: Gemini REST API wrapper with file base64 encoding.

### Data Flow Example – AI Insight
1. Patient selects a report (or uploads a file) from the React UI.
2. Frontend POSTs to `/api/ai/analyze/` with prompt + report info.
3. Django wraps the request, forwards payload to Gemini, stores response as `AIInsight`.
4. Resulting summary propagates back to patient dashboard and updates linked report.

### Security & Compliance Considerations
- JWT access tokens with 60-minute expiry; refresh tokens valid for 24 hours.
- Role-specific permission classes for every endpoint.
- Audit trail stored via `AuditLog`.
- File uploads validated for type/size, stored under `media/reports/`.
- Environment variables for secrets and API keys.

### Deployment Thoughts
- Django + Gunicorn behind Nginx, React served via CDN or static host.
- Use Docker Compose to orchestrate web, worker, and PostgreSQL services.
- Configure HTTPS, CSRF/CORS for production, and object storage (S3/GCS) for media.

