# Sweety — Blood Glucose Tracker

Sweety is a full-stack glucose tracking application that helps patients organize daily blood glucose readings, review trends and statistical reports, and share read-only report access with assigned doctors. It combines a responsive React interface with a PostgreSQL-backed REST API, Redis caching, scheduled background jobs and a reproducible Docker-based development environment.

## Features

- **Authentication:** registration, login and logout, bcrypt password hashing, JWT HTTP-only cookies, protected routes and user-specific data isolation.
- **Reading management:** create, view, edit and delete readings; paginated history and four predefined daily time slots.
- **Reports:** daily, month-to-date and previous-month statistics, interactive charts and friendly empty states.
- **Doctor access:** patients grant or revoke access; doctors view reports for assigned patients only. Public registration creates patient accounts.

### Reading validation

Each reading includes a date, a time slot and an integer glucose value in mg/dL. The supported slots are Morning (fasting), After breakfast, After lunch and After dinner.

| Rule | Expected behavior |
| --- | --- |
| Required value | Reject missing glucose values |
| Integer range | Accept only whole numbers from 40 to 600 mg/dL |
| Unique slot | Allow one reading per user, date and slot |
| Daily limit | Allow at most four readings per user per day |
| Date | Reject future dates |

The frontend provides validation feedback; the API enforces the rules independently. A PostgreSQL composite unique constraint prevents duplicate slots, including concurrent inserts.

### Reports

Each report includes the highest, lowest and average reading (rounded to one decimal place), reading count and an empty state when no data exists. Daily reports also list each reading and its slot.

| Report | Date range | Example for 24 Dec 2026 |
| --- | --- | --- |
| Daily | Selected date | 24 Dec 2026 |
| Month-to-date | First day of the selected month through selected date | 1–24 Dec 2026 |
| Monthly | Entire preceding calendar month | 1–30 Nov 2026 |

### Engineering capabilities

| Capability | Implementation |
| --- | --- |
| Pagination | Paginated reading history (`page`, `limit`) |
| Charts | Recharts glucose trends |
| Docker | Complete Docker Compose stack |
| Frontend tests | Vitest and React Testing Library |
| Redis | Report caching, expiration and invalidation on reading changes |
| BullMQ | Scheduled reminder logs for patients with incomplete daily readings |
| Doctor role | Consent-based, read-only access to assigned patient reports |

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, JavaScript, Tailwind CSS v4, React Router, Axios, Lucide React, Recharts |
| Backend | Node.js, Express, Prisma ORM, Zod, bcrypt, JWT, Helmet |
| Data and jobs | PostgreSQL, Redis, BullMQ |
| Infrastructure | Docker Compose, Nginx |
| Testing | Vitest, Supertest, React Testing Library |

## Architecture

```mermaid
flowchart LR
    U[Patient or doctor] --> F[Browser / React]
    F --> N[Nginx / API proxy]
    N --> A[Express REST API]
    A --> S[Authentication, authorization and services]
    S --> P[Prisma]
    P --> D[(PostgreSQL)]
    S --> C[(Redis report cache)]
    W[BullMQ reminder worker] <--> Q[(Queue Redis)]
    W --> D
```

PostgreSQL is the primary data store. Redis report caching and the BullMQ queue run as separate services in Docker, keeping temporary report data separate from job state. The reminder worker queries PostgreSQL independently of the API.

## Application workflow

### Patient workflow

1. Register with a name, email and password, then sign in. The API hashes the password with bcrypt and issues an HTTP-only JWT cookie when authentication succeeds.
2. Open the dashboard to see the current day's statistics, glucose trend and completed reading slots.
3. Add, view, edit or delete a reading. The API independently checks the authenticated user, date, slot and glucose value before Prisma writes to PostgreSQL. Database uniqueness prevents duplicate daily slots.
4. Open Reports to select a date and view daily, month-to-date or previous-month statistics and charts.
5. Grant or revoke a registered doctor's report access through My Doctors.

### Doctor workflow

1. A trusted operator provisions a doctor account; public signup cannot assign the doctor role.
2. The doctor signs in through the same authentication interface and opens their assigned-patient dashboard.
3. The doctor selects a patient and requests a report. The API verifies both the doctor role and an active patient assignment before accessing report data or the cache.
4. The doctor has read-only report access. After revocation, new requests from that doctor for the patient's reports are denied without changing the patient's readings.

### Report and cache workflow

```mermaid
flowchart TD
    R[Request report and selected date] --> A{Authorized?}
    A -->|No| X[Reject request]
    A -->|Yes| C{Cached report available?}
    C -->|Yes| S[Return report]
    C -->|No| D[Query PostgreSQL for date range]
    D --> G[Calculate statistics and chart data]
    G --> K[Cache result temporarily]
    K --> S
    M[Create, edit or delete reading] --> P[Persist change]
    P --> I[Invalidate affected report cache]
```

### Background job workflow

The BullMQ worker schedules a daily reminder job at 9:00 PM Asia/Kolkata time. It retrieves patient accounts and their reading counts from PostgreSQL, records a reminder log for incomplete daily slots, and tracks job completion through the Redis queue. Reminder processing is independent of interactive API requests.

## Getting started (recommended: Docker Compose)

### Prerequisites

- Git
- Docker Desktop or Docker Engine with Docker Compose
- Node.js 24 and npm for development and frontend tests

### 1. Clone the repository

```bash
git clone https://github.com/pravinn18/sweety-glucose-tracker.git
cd sweety-glucose-tracker
```

### 2. Configure the Docker environment

Copy the example configuration. On Windows PowerShell:

```powershell
Copy-Item .env.docker.example .env.docker
```

On Linux or macOS:

```bash
cp .env.docker.example .env.docker
```

Edit `.env.docker`: set `DOCKER_DB_PASSWORD` to a strong URL-safe test database password and `DOCKER_JWT_SECRET` to a random secret of at least 32 characters. Review the other variables in the template. Keep the real environment file private.

### 3. Build and start services

```bash
docker compose --env-file .env.docker up --build -d
docker compose --env-file .env.docker ps
```

Compose starts the frontend, Express API, PostgreSQL, report-cache Redis, queue Redis and BullMQ worker. The backend applies the committed Prisma migrations during startup.

Open **http://localhost:8080**. The database health endpoint is **http://localhost:8080/api/health/db**.

### 4. Seed demonstration accounts

```bash
docker compose --env-file .env.docker exec backend npm run db:seed
docker compose --env-file .env.docker exec backend npm run db:seed:doctor
```

The patient seed creates a demo account with sample readings. The doctor seed creates the demo doctor. Both seeds are designed to be rerunnable without duplicating the seeded records.

| Account | Email | Default demo password |
| --- | --- | --- |
| Patient | `demo@sweety.example` | `SweetyDemo@123` |
| Doctor | `doctor@sweety.example` | `SweetyDoctor@123` |

These are local demonstration credentials only. Use configured seed passwords if overridden; never use these defaults in production.

### 5. Demonstrate the doctor workflow

1. Sign in as a patient and open **My Doctors**.
2. Grant access to `doctor@sweety.example`.
3. Sign in as the doctor in a separate browser session.
4. Select the assigned patient and view daily, month-to-date or monthly reports.
5. Revoke access from the patient account and refresh the doctor view. Subsequent report requests must be denied, including requests for cached reports.

To provision another doctor in the development environment:

```bash
docker compose --env-file .env.docker exec backend npm run doctor:create
```

Enter the name, email and password when prompted; password input is hidden. The command creates a new doctor account without promoting existing patient accounts. It is a trusted-operator development utility, not a professional identity verification system or public registration endpoint.

### 6. Stop or restart safely

```bash
docker compose --env-file .env.docker stop
# Restart later:
docker compose --env-file .env.docker up -d
```

Avoid `docker compose down -v` unless intentionally removing the local database and other named volumes.

## Local development (without Docker)

Docker is recommended for reviewing the complete application. For separate development processes, provide a reachable PostgreSQL database and the Redis connections required by the backend configuration. A hosted PostgreSQL database such as Neon may be used instead of local PostgreSQL.

### Backend

```bash
cd Backend
npm ci
```

Copy `Backend/.env.example` to `Backend/.env`. Set the database connection URL, JWT secret and remaining required configuration. Set `NODE_ENV=development` for demo seeding and configure `CLIENT_URL` to match the Vite frontend origin (normally `http://localhost:5173`). Review Redis and reminder settings in the template before starting the corresponding services.

```bash
npx prisma generate
npx prisma migrate deploy
npm run db:seed
npm run db:seed:doctor
npm run dev
```

The API runs on `http://localhost:5000`. If you have configured the queue Redis and want to run the reminder worker outside Docker, open another terminal in `Backend` and run `npm run worker:reminders`.

### Frontend

In a separate terminal, from the repository root:

```bash
cd Frontend
npm ci
```

Copy `Frontend/.env.example` to `Frontend/.env` and set the local API URL:

```env
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev
```

Open `http://localhost:5173` (or the port printed by Vite). Docker and a separately configured local or Neon database contain independent records; create and use demo accounts in the same environment.

## Environment configuration

| Template | Purpose |
| --- | --- |
| `Backend/.env.example` | Server, database, JWT, frontend origin, timezone, Redis and reminder configuration |
| `Frontend/.env.example` | Frontend API URL |
| `.env.docker.example` | Docker environment configuration |

The example files document configurable variables. Replace development placeholders with appropriate local values; do not commit real `.env` or `.env.docker` files.

## REST API

All paths below are relative to `/api`. Protected endpoints require an authenticated session and the appropriate role.

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/auth/register` | Register a patient |
| POST | `/auth/login` | Sign in |
| POST | `/auth/logout` | End the session |
| GET | `/auth/me` | Current user |
| GET | `/readings?page=1&limit=20` | Paginated reading history |
| POST | `/readings` | Create a reading |
| PATCH | `/readings/:id` | Update a reading |
| DELETE | `/readings/:id` | Delete a reading |
| GET | `/reports/daily?date=2026-12-24` | Daily report |
| GET | `/reports/mtd?date=2026-12-24` | Month-to-date report |
| GET | `/reports/monthly?date=2026-12-24` | Previous-month report |
| GET | `/patient/doctors` | List authorized doctors |
| POST | `/patient/doctors` | Grant doctor access by email |
| DELETE | `/patient/doctors/:doctorId` | Revoke doctor access |
| GET | `/doctor/patients` | List assigned patients |
| GET | `/doctor/patients/:patientId/reports/:type` | Read an assigned patient's report |
| GET | `/health/db` | Database health check |

## Database design

| Model | Responsibility | Important constraint |
| --- | --- | --- |
| `User` | Identity, hashed password and patient/doctor role | Unique email |
| `Reading` | User, date, time slot and glucose value | Unique `(userId, date, slot)` |
| `DoctorPatient` | Patient consent and doctor assignment | Unique `(doctorId, patientId)` |

Prisma migrations and the schema are committed under `Backend/prisma/`. Patients may manage only their own readings. Doctor authorization checks the active assignment before returning a report, even when the report is cached.

## Redis cache and BullMQ worker

Report results are cached temporarily. Reading creation, updates and deletion invalidate the relevant report cache. The reminder worker is scheduled daily at 9:00 PM in the Asia/Kolkata timezone and logs incomplete daily reading slots. It does not send email, SMS or medical alerts.

Run a reminder job manually:

```bash
docker compose --env-file .env.docker exec worker npm run reminders:run
docker compose --env-file .env.docker logs --tail=60 worker
```

Check Redis connectivity:

```bash
docker compose --env-file .env.docker exec redis redis-cli PING
docker compose --env-file .env.docker exec queue-redis redis-cli PING
```

## Automated testing

The project includes 77 automated tests across the following suites:

| Suite | Tests |
| --- | ---: |
| Backend API integration | 20 |
| Doctor authorization | 13 |
| Redis report caching | 8 |
| Reminder logic | 5 |
| API health checks | 5 |
| Frontend authentication | 8 |
| Frontend reading form | 18 |
| **Total** | **77** |

Tests cover authentication, reading CRUD and validation, user isolation, report calculations and date boundaries, doctor consent and revocation, cache behavior and reminder logic.

### Run backend tests

Start the local Docker stack first. From the repository root:

```bash
docker compose --env-file .env.docker exec -T -e SWEETY_DOCKER_TESTS=1 backend npm test
```

Run database-dependent tests only against the local demonstration Docker environment. Never run integration tests against a database containing real patient information.

### Run frontend tests, lint and build

From the repository root:

```bash
cd Frontend
npm ci
npm test
npm run lint
npm run build
```

## Project structure

```text
SWEETY/
├── Backend/
│   ├── prisma/                 # Schema, migrations and seed scripts
│   ├── src/                    # API, middleware, services, validators and jobs
│   ├── tests/                  # API integration and unit tests
│   ├── .env.example
│   └── Dockerfile
├── Frontend/
│   ├── src/                    # Pages, components, routes, services and tests
│   ├── .env.example
│   ├── Dockerfile
│   └── nginx.conf
├── screenshots/                # Application demonstration screenshots
├── .env.docker.example
├── docker-compose.yml
├── package.json
└── README.md
```

## Screenshots

[View application screenshots](./screenshots/).

The screenshots demonstrate application workflows using fictional demonstration data.

## Notes

### Assumptions

- Glucose readings use integer mg/dL values and date-only reading records.
- The application interprets dates in Asia/Kolkata.
- Daily readings are limited to four predefined slots, one reading per slot.
- Monthly reports refer to the full previous calendar month.
- Doctor accounts are provisioned by a trusted operator; patients manage report access explicitly.
- Background reminders generate application logs rather than external notifications.

### Improvements with more time

- Add browser-based end-to-end tests and automated continuous integration.
- Optimize frontend bundle size with route-level code splitting.
- Develop a verified doctor onboarding and administration process, audit logging and account recovery.
- Review and remediate dependency audit findings and perform further security, privacy and operational testing before any production deployment.

## Disclaimer

Sweety is a demonstration application for personal glucose tracking. It is not a medical device and does not provide diagnosis, treatment recommendations or emergency monitoring. Additional security and privacy reviews are required before handling real patient data.

## Author

**Pravin Kumar** — B.E. Computer Science and Engineering

[GitHub profile](https://github.com/pravinn18) · [Project repository](https://github.com/pravinn18/sweety-glucose-tracker)
