<<<<<<< HEAD
# Task Manager – Full Stack

A task-management application with user registration/login, JWT authentication, CRUD tasks, task status, priority, category, due dates, search/filter, and a dashboard summary.

## Tech stack
- Java 17, Spring Boot 3.3.4
- Spring Web (REST API), Spring Data JPA, Spring Security
- JWT (jjwt), BCrypt password hashing
- MySQL 8
- React + Vite

## Requirements
- JDK 17 (JDK 11 is not sufficient for Spring Boot 3)
- Maven 3.8+
- Node.js LTS + npm
- MySQL 8

## 1. Create database
In MySQL:
```sql
CREATE DATABASE task_manager;
```
Default local configuration expects user `root` and an empty password. Adjust `backend/src/main/resources/application.properties` or set environment variables:
- `DB_URL`
- `DB_USERNAME`
- `DB_PASSWORD`
- `JWT_SECRET` (use a strong secret of at least 32 characters)

## 2. Start backend
```powershell
cd backend
mvn spring-boot:run
```
API base URL: `http://localhost:8080/api`

## 3. Start frontend (new terminal)
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

## API overview
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/tasks` (optional `status` and `q` query parameters)
- `POST /api/tasks`
- `GET /api/tasks/{id}`
- `PUT /api/tasks/{id}`
- `DELETE /api/tasks/{id}`
- `GET /api/tasks/dashboard`

All task endpoints require `Authorization: Bearer <JWT>`. Each task is scoped to the authenticated user.

## Task fields
`title`, `description`, `status` (`TODO`, `IN_PROGRESS`, `DONE`), `priority` (`LOW`, `MEDIUM`, `HIGH`), `category`, `dueDate`.

## Important
This is a starter project generated for local learning. Before publishing/deploying, replace the development JWT secret, configure production database credentials, add stronger error handling and tests, and review security/CORS settings. It has not been run in your local environment yet.
=======
# TaskFloww
>>>>>>> c291039eabcb2432eefa02e900dc8cbfcd27d328
