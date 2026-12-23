# Sweety — Blood Glucose Tracker

Sweety is a full-stack web application that allows
users to record, manage and review their daily blood
glucose readings through an intuitive dashboard and
date-based reports.

This project was developed as part of the Junior Full
Stack Developer – JavaScript & AI technical
assignment at Kenpath.

## Features

### Authentication

- User registration and login
- Password hashing with bcrypt
- JWT-based authentication using HTTP-only cookies
- Protected routes and user-specific data access
- Persistent authentication sessions
- Logout functionality

### Glucose Readings

- Create, view, update and delete readings
- Four predefined daily time slots
- Maximum of four readings per day
- Prevention of duplicate readings for the same slot
- Whole-number glucose validation between 40 and 600 mg/dL
- Prevention of future-dated readings
- Date-based filtering

### Reports

- Daily report
- Month-to-date report
- Previous calendar month report
- Highest and lowest glucose readings
- Average glucose rounded to one decimal place
- Total reading count
- Daily breakdown by time slot
- Empty states when readings are unavailable

### Additional Features

- Responsive dashboard
- Paginated reading history
- Glucose visualization charts
- Database seed script with sample data

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL (Neon) |
| ORM | Prisma |
| Authentication | JWT, bcrypt, HTTP-only cookies |
| Validation | Zod |
| HTTP Client | Axios |
| Routing | React Router |
| Charts | Recharts |
| Icons | Lucide React |
| Testing Tools | Vitest, Supertest |
| Version Control | Git, GitHub |

## Architecture

```mermaid
flowchart LR
    A[React Frontend] -->|HTTP / JSON| B[Express API]
    B --> C[Authentication and Validation]
    C --> D[Service Layer]
    D --> E[Prisma ORM]
    E --> F[(PostgreSQL)]
```

The application follows a layered architecture
that separates routing, controllers, validation,
business logic and database access.

## Project Structure

```text
SWEETY/
├── Backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── src/
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── Frontend/
│   ├── src/
│   ├── .env.example
│   └── package.json
├── screenshots/
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 24.x
- npm
- PostgreSQL database or Neon account
- Git

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd sweety-glucose-tracker
```

### 2. Configure the backend

```bash
cd Backend
npm ci
```

Copy `.env.example` to `.env` and configure
your PostgreSQL connection string and JWT secret.

Example environment variables:

```env
NODE_ENV=development
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secure_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
APP_TIMEZONE=Asia/Kolkata
```

### 3. Initialize the database

Apply the existing Prisma migrations:

```bash
npx prisma migrate deploy
npx prisma generate
```

### 4. Seed sample data

```bash
npm run db:seed
```

The seed script creates a demo user and sample
glucose readings for daily and monthly reports.

The script is idempotent and can be executed
repeatedly without inserting duplicate readings
for the same user, date and slot.

### 5. Start the backend

```bash
npm run dev
```

Backend URL:

http://localhost:5000

### 6. Configure the frontend

Open a separate terminal:

```bash
cd Frontend
npm ci
```

Create a `.env` file using `.env.example`.

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

http://localhost:5173

## Demo Credentials

| Field | Value |
|---|---|
| Email | demo@sweety.example |
| Password | SweetyDemo@123 |

These credentials are intended for local
demonstration after running the development
seed script.

All seeded glucose readings are synthetic
sample data.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a user |
| POST | /api/auth/login | Authenticate a user |
| GET | /api/auth/me | Retrieve current user |
| POST | /api/auth/logout | Logout |

### Glucose Readings

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/readings | Retrieve readings |
| POST | /api/readings | Create a reading |
| GET | /api/readings/:id | Retrieve a reading |
| PATCH | /api/readings/:id | Update a reading |
| DELETE | /api/readings/:id | Delete a reading |

Example request:

```json
{
  "date": "2026-12-23",
  "slot": "MORNING_FASTING",
  "value": 95
}
```

Pagination example:

```text
GET /api/readings?page=1&limit=20
```

### Reports

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/reports/daily | Daily report |
| GET | /api/reports/mtd | Month-to-date report |
| GET | /api/reports/monthly | Previous month report |

Example:

```text
GET /api/reports/daily?date=2026-12-23
```

### Health

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | API health check |
| GET | /api/health/db | Database health check |

## Database Design

The database consists of two primary entities:

- User
- Reading

A user can have multiple glucose readings.

```mermaid
erDiagram
    USER ||--o{ READING : records

    USER {
        string id PK
        string name
        string email UK
        string passwordHash
    }

    READING {
        string id PK
        string userId FK
        date date
        enum slot
        int value
    }
```

Each reading belongs to exactly one user.

A composite unique constraint on the user ID,
date and time slot prevents duplicate readings.

## Validation Rules

| Rule | Validation |
|---|---|
| Glucose value | Required |
| Data type | Whole number |
| Value range | 40–600 mg/dL |
| Daily limit | Maximum four readings |
| Slot uniqueness | One reading per slot per date |
| Reading date | Cannot be in the future |
| Ownership | Users can access only their own readings |

Validation is performed on the backend.
The frontend also provides user-friendly
validation feedback.

## Testing

### Backend

```bash
cd Backend
npm test
```

### Frontend lint and production build

```bash
cd Frontend
npm run lint
npm run build
```

Vitest is configured for backend testing.
The project also supports manual API and UI
verification of the main application workflows.

The current automated test coverage is limited.
Expanding integration and component test coverage
using an isolated PostgreSQL test database is a
planned improvement.

## Security

- Passwords are hashed using bcrypt.
- JWT tokens are stored in HTTP-only cookies.
- Protected endpoints require authentication.
- Reading operations enforce user ownership.
- Request data is validated using Zod.
- Duplicate records are prevented using database
  constraints.
- Sensitive environment variables are excluded
  from version control.
- Demo seeding is restricted to development.

## Screenshots

Application screenshots are available in the
`screenshots` directory.

## Notes and Assumptions

- Each user records a maximum of four measurements
  per day using predefined time slots.
- Glucose measurements are recorded in mg/dL.
- Date handling uses the configured application
  timezone, which defaults to Asia/Kolkata.
- Monthly reports represent the complete calendar
  month before the selected date.
- Demo data is synthetic and intended only for
  application demonstration.
- Sweety is a tracking application, not a medical
  diagnosis or treatment recommendation system.

## Future Improvements

- Expand automated integration and frontend tests.
- Introduce an isolated test database for CI.
- Add patient-doctor access with role-based permissions.
- Introduce scheduled reading reminders.
- Implement report caching if required at scale.
- Add downloadable report exports.

## Author

**Pravin Kumar**

B.E. Computer Science and Engineering

Full Stack Developer

Developed as part of the Kenpath technical assignment.


## Run with Docker Compose

Sweety supports a containerized local development and
demonstration environment using Docker Compose.

The configuration includes:

- React frontend served through Nginx
- Node.js and Express backend
- PostgreSQL database
- Automatic Prisma migrations
- Persistent database storage
- Docker health checks

### Prerequisites

- Docker Desktop
- Docker Compose
- A local `.env.docker` file based on
  `.env.docker.example`

Set a random hexadecimal database password and
a strong random JWT secret in `.env.docker`.

### Start the application

From the project root:

```bash
docker compose --env-file .env.docker up --build -d
```

### Seed the database

```bash
docker compose --env-file .env.docker exec backend npm run db:seed
```

Open the application at:

http://localhost:8080

### Run automated tests

With the Docker services running:

```bash
docker compose --env-file .env.docker exec -e SWEETY_DOCKER_TESTS=1 backend npm test
```

The integration tests use temporary users
inside the Docker PostgreSQL database.

The tests do not require access to the Neon
development database.

### Stop the application

```bash
docker compose --env-file .env.docker down
```

The database volume is retained when the
containers are stopped.

This Docker setup is intended for local
development, testing and demonstration.

## Automated Testing

Sweety includes automated API integration tests using
Vitest, Supertest and PostgreSQL.

### Test Results

- Test suites: 2 passed
- Total tests: 24 passed
- Integration tests: 19 passed
- Health and protected endpoint tests: 5 passed

### Coverage

- User authentication and password hashing
- JWT HTTP-only cookies
- Reading CRUD operations
- Glucose value and date validation
- Duplicate slot prevention
- Maximum daily reading limit
- Concurrent duplicate requests
- User isolation and authorization
- Daily, month-to-date and monthly reports
- Empty report handling
- Leap year and calendar year boundaries

### Run Tests

Start the Docker services:

```bash
docker compose --env-file .env.docker up -d
```

Execute the full test suite:

```bash
docker compose --env-file .env.docker exec -e SWEETY_DOCKER_TESTS=1 backend npm test
```

The integration tests use temporary users in the local
Docker PostgreSQL database and clean up their generated
records after execution.

The existing Neon development database is not used by
the Docker integration test suite.


## Redis Report Caching

Sweety uses Redis to cache daily, month-to-date
and monthly glucose reports.

### Caching strategy

- Cache-aside pattern
- User-specific Redis hashes
- Configurable 60-second expiration
- Cache invalidation after successful
  reading creation, updates and deletion
- Generation-based protection against
  outdated concurrent cache writes
- PostgreSQL fallback when Redis is unavailable

Redis is included in the Docker Compose
environment and is accessible only within
the internal Docker network.

Caching is optional. Leave REDIS_URL empty
to run the backend without Redis.

### Environment Variables

```env
REDIS_URL=
REPORT_CACHE_TTL_SECONDS=60
```

### Limitations

The cache failure bypass is designed for
a single backend instance. A production
multi-instance deployment would require
additional distributed invalidation guarantees.

Direct database or seed-script modifications
may not invalidate the cache immediately.
Cached entries expire after their TTL.