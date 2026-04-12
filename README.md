# Notes App - Full Stack Challenge

A full-stack note-taking application with category tagging and filtering. Built with NestJS, React, TypeScript, and PostgreSQL.

- **Live Demo (Frontend):** [https://notes-frontend-production-406b.up.railway.app](https://notes-frontend-production-406b.up.railway.app)
- **API Documentation (Swagger):** [https://notes-backend-production-83ec.up.railway.app/api](https://notes-backend-production-83ec.up.railway.app/api)

## Test Credentials
To evaluate the app without registering, you can use the following default account:
- **Username:** john_doe
- **Password:** 4EMw00qYMrDCRnrK

> Note: JWT session is set to 24h for easier evaluation


## Tech Stack

### Backend

**Architecture:** Strictly follows the Controller-Service-Repository pattern for clear separation of concerns.

| Technology | Version |
|-----------|---------|
| NestJS    | 11.0.1  |
| TypeScript | 5.7.3   |
| TypeORM   | 0.3.28  |
| PostgreSQL | 18.3    |

### Frontend
| Technology | Version |
|-----------|---------|
| React     | 19.2.4  |
| TypeScript | 6.0.2   |
| Vite      | 8.0.4   |
| Tailwind CSS | 4.2.2 |

## Prerequisites

- Docker
- Docker Compose

## Run the Application

```bash
make dev
```

This starts the full stack:
- Frontend: http://localhost:5173
- Backend: http://localhost:3000

## CI/CD Pipeline

The project uses **GitHub Actions** with:

- **ESLint**: Backend code linting
- **Integration Tests**: Backend integration test suite
- **Unit Tests**: Backend unit test suite
