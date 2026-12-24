# Sweety — Blood Glucose Tracker

Sweety is a full-stack web application that enables patients to
record, manage and review their daily blood glucose readings.

It provides personal glucose reports, interactive charts,
consent-based doctor access, Redis caching and scheduled
background reminder jobs.

Developed as part of the Kenpath Junior Full Stack Developer
– JavaScript & AI technical assignment.

## Features

### Authentication and Authorization

- User registration, login and logout.
- Password hashing using bcrypt.
- JWT authentication using HTTP-only cookies.
- Protected API endpoints and frontend routes.
- Role-based access control for patients and doctors.
- User-specific data isolation.

### Glucose Reading Management

Patients can create, view, update and delete glucose readings.

Four predefined reading slots are supported:

1. Morning (fasting)
2. After breakfast
3. After lunch
4. After dinner

Validation rules:

- Glucose value is required.
- Values must be whole numbers between 40 and 600 mg/dL.
- Only one reading per slot is allowed per day.
- A maximum of four readings can be recorded per day.
- Future dates are not allowed.

Validation is implemented on both the frontend and backend.
PostgreSQL constraints prevent duplicate reading slots.

### Reports and Analytics

Each report provides:

- Highest glucose reading.
- Lowest glucose reading.
- Average glucose reading, rounded to one decimal place.
- Total number of readings.
- Interactive glucose trend charts.
- Friendly empty states when no readings are available.

| Report | Date Range |
|--------|------------|
| Daily | Selected date |
| Month-to-date | First day of the selected month to the selected date |
| Monthly | Complete previous calendar month |

Daily reports also display individual readings and their corresponding time slots.

### Doctor Access

- Patients can grant and revoke doctor access.
- Doctors can view only patients assigned to them.
- Doctors have read-only access to patient reports.
- Doctors cannot modify or delete patient readings.
- Public registration creates patient accounts only.
- New doctor accounts can be provisioned through a trusted operator command.
- Authorization is checked before cached reports are returned.

## Bonus Features

All seven optional assignment features have been implemented.

| Feature | Implementation |
|---------|----------------|
| Pagination | Paginated glucose reading history |
| Charts | Recharts glucose trend visualization |
| Docker | Complete multi-container application setup |
| Frontend testing | Vitest and React Testing Library |
| Caching | Redis report caching and invalidation |
| Background jobs | BullMQ scheduled reminder worker |
| Doctor role | Consent-based patient report access |

## Technology Stack

### Frontend

- React
- Vite
- JavaScript
- Tailwind CSS v4
- React Router
- Axios
- Lucide React
- Recharts

### Backend

- Node.js
- Express.js
- Prisma ORM
- PostgreSQL
- Zod
- bcrypt
- JSON Web Tokens
- Helmet

### Infrastructure

- Docker
- Docker Compose
- Nginx
- Redis
- BullMQ

### Testing

- Vitest
- Supertest
- React Testing Library

## Application Architecture

```mermaid
flowchart TD
    U[Patient / Doctor] --> F[React Frontend]
    F --> N[Nginx API Proxy]
    N --> A[Express REST API]

    A --> M[Authentication and Authorization]
    M --> S[Service Layer]

    S --> P[Prisma ORM]
    P --> D[(PostgreSQL)]

    S --> R[(Redis Report Cache)]

    Q[(Redis Job Queue)] --> W[BullMQ Reminder Worker]
    W --> D
```

PostgreSQL is the primary persistent data store.

Redis is used for temporary report caching and background job
management, not as a replacement for PostgreSQL.

Separate Redis services are used for report caching and the
BullMQ job queue.

## Project Structure

```text
SWEETY/
├── Backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   ├── seed.js
│   │   ├── seed-doctor.js
│   │   └── create-doctor.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── jobs/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
│
├── Frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── tests/
│   │   └── utils/
│   ├── .env.example
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── .env.docker.example
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Getting Started

Docker Compose is the recommended setup for reviewing
the complete application.

### Prerequisites

- Git
- Docker Desktop or Docker Engine
- Docker Compose
- Node.js and npm for local development

The project was developed using Node.js 24.

### 1. Clone the Repository

```bash
git clone https://github.com/pravinn18/sweety-glucose-tracker.git

cd sweety-glucose-tracker
```

### 2. Configure Environment Variables

Windows PowerShell:

```powershell
Copy-Item .env.docker.example .env.docker
```

Linux or macOS:

```bash
cp .env.docker.example .env.docker
```

Replace the placeholder database password and JWT secret
in `.env.docker` with secure values.

Use a URL-safe database password because the password is
included in the PostgreSQL connection URL.

Use a JWT secret of at least 32 characters.

Do not commit real environment files or credentials.

### 3. Start the Application

Ensure Docker is running.

```bash
docker compose --env-file .env.docker up --build -d
```

Check container status:

```bash
docker compose --env-file .env.docker ps
```

The application starts six services:

| Service | Responsibility |
|---------|----------------|
| frontend | React application served by Nginx |
| backend | Express REST API |
| db | PostgreSQL database |
| redis | Report cache |
| queue-redis | Background job queue |
| worker | BullMQ reminder processing |

Database migrations are applied during backend container startup.

### 4. Create Demo Accounts

```bash
docker compose --env-file .env.docker exec backend npm run db:seed

docker compose --env-file .env.docker exec backend npm run db:seed:doctor
```

### 5. Open the Application

Application:

http://localhost:8080

Database health endpoint:

http://localhost:8080/api/health/db

## Demo Accounts

The following accounts are intended for local demonstration.

| Role | Email | Default Demo Password |
|------|-------|-----------------------|
| Patient | demo@sweety.example | SweetyDemo@123 |
| Doctor | doctor@sweety.example | SweetyDoctor@123 |

If demo passwords are overridden in the environment,
use the configured values instead.

Demo account seed scripts can be rerun without intentionally
creating duplicate accounts or readings.

Do not use these credentials in production.

## Doctor Access Workflow

1. Sign in with the demo patient account.
2. Navigate to My Doctors.
3. Grant access using the doctor's registered email.
4. Open a separate browser session.
5. Sign in with the doctor account.
6. Select an assigned patient.
7. View the patient's glucose reports.

The patient may revoke access at any time.
Subsequent report requests are denied after revocation,
including requests for previously cached reports.

### Create Additional Doctor Accounts

The development environment includes an interactive
doctor provisioning command.

```bash
docker compose --env-file .env.docker exec backend npm run doctor:create
```

The operator enters the doctor's name, email and password,
then confirms account creation.

The script validates inputs, hashes the password and assigns
the DOCTOR role.

Existing accounts are not automatically promoted to doctors.

This command is restricted to the development environment.
It is not a public registration endpoint or a medical
professional verification system.

## Local Development Without Docker

Docker is recommended for the complete application,
including both Redis services and the background worker.

The frontend and backend can also be developed separately.

### Backend Setup

```bash
cd Backend

npm ci
```

Copy `.env.example` to `.env`.

Configure the PostgreSQL connection URL and the remaining
environment variables listed in the example file.

A local PostgreSQL instance or a hosted PostgreSQL
database such as Neon can be used.

Generate Prisma Client and apply the migrations:

```bash
npx prisma generate

npx prisma migrate deploy
```

Create demo accounts in the development database:

```bash
npm run db:seed

npm run db:seed:doctor
```

Start the development server:

```bash
npm run dev
```

Backend URL:

http://localhost:5000

Configure the Redis connections according to the environment
template if caching and background jobs are required outside Docker.

### Frontend Setup

Open a separate terminal:

```bash
cd Frontend

npm ci
```

Copy `.env.example` to `.env`.

Configure the API URL:

```env
VITE_API_URL=http://localhost:5000/api
```

Ensure the backend CLIENT_URL matches the frontend origin.

Start the frontend:

```bash
npm run dev
```

Frontend URL:

http://localhost:5173

The Docker PostgreSQL database and a separately configured
development database contain independent data.

## Environment Configuration

The repository provides the following templates:

| File | Purpose |
|------|---------|
| Backend/.env.example | Backend configuration |
| Frontend/.env.example | Frontend API configuration |
| .env.docker.example | Docker Compose configuration |

Common configuration includes:

- PostgreSQL connection URL.
- JWT signing secret and expiration.
- Backend port and application environment.
- Frontend origin and API URL.
- Application timezone.
- Redis cache and queue connections.
- Background reminder scheduling.

Refer to the environment templates for the complete
configuration variable names and defaults.

Real secrets are excluded from version control.

## REST API Endpoints

All routes are prefixed with `/api`.

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /auth/register | Register a patient |
| POST | /auth/login | Authenticate a user |
| POST | /auth/logout | End the user session |
| GET | /auth/me | Retrieve the authenticated user |

### Glucose Readings

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /readings | Retrieve reading history |
| POST | /readings | Create a reading |
| PATCH | /readings/:id | Update a reading |
| DELETE | /readings/:id | Delete a reading |

### Reports

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /reports/daily | Daily report |
| GET | /reports/mtd | Month-to-date report |
| GET | /reports/monthly | Previous month report |

Example:

```http
GET /api/reports/daily?date=2026-12-24
```

### Patient Doctor Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /patient/doctors | List authorized doctors |
| POST | /patient/doctors | Grant doctor access |
| DELETE | /patient/doctors/:doctorId | Revoke doctor access |

### Doctor Reports

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /doctor/patients | List assigned patients |
| GET | /doctor/patients/:patientId/reports/:type | Retrieve an assigned patient's report |

## Database Design

The main PostgreSQL models are:

| Model | Responsibility |
|-------|----------------|
| User | Identity, hashed credentials and account role |
| Reading | Glucose values, dates and daily time slots |
| DoctorPatient | Patient consent and doctor assignments |

The Reading model has a composite unique constraint on:

```text
userId + date + slot
```

This prevents duplicate readings for the same user,
date and time slot, including concurrent requests.

The DoctorPatient model has a composite unique constraint on:

```text
doctorId + patientId
```

This prevents duplicate doctor assignments.

## Redis Report Caching

Report results are cached in Redis to reduce repeated
database queries.

The report cache is invalidated when a patient's reading
is created, updated or deleted.

Cached data is temporary and expires according to the
configured cache lifetime.

Doctor authorization is checked before reading cached
patient reports.

## BullMQ Background Reminders

Sweety includes a scheduled reminder worker that checks
patients with incomplete daily glucose readings.

Default schedule:

- Every day at 9:00 PM.
- Timezone: Asia/Kolkata.

The reminder job produces application logs.
It does not send emails, SMS messages or medical advice.

Trigger a reminder manually:

```bash
docker compose --env-file .env.docker exec worker npm run reminders:run
```

View worker logs:

```bash
docker compose --env-file .env.docker logs --tail=60 worker
```

Verify Redis connections:

```bash
docker compose --env-file .env.docker exec redis redis-cli PING

docker compose --env-file .env.docker exec queue-redis redis-cli PING
```

## Automated Testing

The project includes 77 automated tests distributed
across the backend and frontend.

| Test Suite | Tests |
|------------|------:|
| Backend API integration | 20 |
| Doctor authorization | 13 |
| Redis report caching | 8 |
| Reminder logic | 5 |
| API health checks | 5 |
| Frontend authentication | 8 |
| Frontend reading form | 18 |
| Total | 77 |

### Run All Tests from the Project Root

With the local Docker environment running and frontend
dependencies installed:

```bash
npm test
npm run lint
npm run build
```

Individual test suites can also be executed using:

```bash
npm run test:backend
npm run test:frontend
```

### Backend Tests

Start the Docker environment before running the
database-dependent integration tests.

```bash
docker compose --env-file .env.docker exec -e SWEETY_DOCKER_TESTS=1 backend npm test
```

Backend test coverage includes:

- Registration and authentication.
- Password hashing.
- HTTP-only authentication cookies.
- Reading creation, updates and deletion.
- Invalid glucose readings.
- Duplicate reading slots.
- Daily reading limits.
- User-specific data isolation.
- Report calculations and date boundaries.
- Doctor authorization.
- Patient consent and revocation.
- Cache invalidation and expiration.
- Background reminder logic.
- Health endpoints.

### Frontend Tests

```bash
cd Frontend

npm ci

npm test
```

Frontend tests cover authentication state,
session restoration, reading form validation,
duplicate slots and API error handling.

### Code Quality and Production Build

```bash
npm run lint

npm run build
```

Tests that require PostgreSQL and Redis should be executed
in the dedicated local Docker environment, not against a
database containing real patient information.

## Security Considerations

Sweety implements:

- bcrypt password hashing.
- HTTP-only JWT authentication cookies.
- Protected API endpoints.
- Database-level uniqueness constraints.
- Server-side input validation.
- Role-based authorization.
- Patient-level data isolation.
- Consent-based doctor access.
- Cache access authorization.
- Environment-based secret configuration.

This is a technical assignment and demonstration application.
Additional security and privacy reviews are required
before handling real medical information.

## Stopping the Application

Stop all containers while retaining persistent data:

```bash
docker compose --env-file .env.docker stop
```

Restart the application:

```bash
docker compose --env-file .env.docker up -d
```

Avoid adding the `-v` flag to `docker compose down`
unless intentionally deleting the local database
and other named volumes.

## Notes

### Assumptions

- Glucose readings are stored as integer mg/dL values.
- Each patient can record up to four readings per day.
- The application uses the Asia/Kolkata timezone.
- Monthly reports represent the complete previous month.
- Doctors require explicit patient permission to access reports.
- Doctor accounts are provisioned by a trusted operator.
- Background reminders generate application logs.

### Future Improvements

Given additional development time, the application could
be improved with:

- Automated CI/CD workflows.
- Browser-based end-to-end tests.
- Frontend code splitting and bundle optimization.
- Verified doctor onboarding and administration.
- Password recovery and email verification.
- Audit logging and production monitoring.
- Dependency audit remediation and security hardening.
- Production deployment with managed infrastructure.

## Screenshots

Application screenshots can be found in the repository's
screenshots directory once included.

## Disclaimer

Sweety is a personal glucose tracking demonstration tool.
It does not provide medical diagnosis, treatment recommendations
or emergency monitoring.

## Author

**Pravin Kumar**

Full Stack Developer | B.E. Computer Science and Engineering

GitHub: https://github.com/pravinn18

Repository:
https://github.com/pravinn18/sweety-glucose-tracker