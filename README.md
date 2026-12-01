# StoreRate — Full-Stack Store Rating Web Application

**Live Application:** https://roxiler-rating-app-orpin.vercel.app

A production-ready full-stack Store Rating platform built inside a monorepo (`/server` and `/client`) for the **Roxiler FullStack Intern Coding Challenge**.

---

## Tech Stack

- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`
- **Database & ORM:** PostgreSQL + Prisma ORM (`@prisma/client`, `prisma`) with SQL migrations and relational constraints
- **Frontend:** React.js (Vite), Tailwind CSS, React Router, Axios, Lucide Icons (`lucide-react`)

---

## Monorepo Structure

```text
├── package.json              # Root convenience scripts
├── README.md                 # Documentation, ER schema & demo credentials
├── server/                   # Express + Prisma REST API
│   ├── .env.example
│   ├── package.json
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── seed.js
│   │   └── migrations/
│   │       ├── migration_lock.toml
│   │       └── 20261201000000_init/migration.sql
│   ├── src/
│   │   ├── app.js
│   │   ├── index.js
│   │   ├── config/prisma.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── utils/
│   └── tests/api.test.js
└── client/                   # React + Vite + Tailwind frontend
    ├── .env.example
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── api/axios.js
        ├── context/AuthContext.jsx
        ├── components/
        ├── pages/
        └── utils/validators.js
```

---

## Relational Database Schema (ER Diagram)

```mermaid
erDiagram
    USERS ||--o| STORES : "owns (optional 1:1 via ownerId)"
    USERS ||--o{ RATINGS : "submits (1:N)"
    STORES ||--o{ RATINGS : "receives (1:N)"

    USERS {
        int id PK
        string name "VARCHAR(60), min 20 chars"
        string email UK "VARCHAR(255), unique"
        string password "VARCHAR(255), bcrypt hash"
        string address "VARCHAR(400)"
        enum role "ADMIN | USER | STORE_OWNER"
        datetime createdAt
        datetime updatedAt
    }

    STORES {
        int id PK
        string name "VARCHAR(60), min 20 chars"
        string email UK "VARCHAR(255), unique"
        string address "VARCHAR(400)"
        int ownerId FK,UK "Nullable, SET NULL on delete"
        datetime createdAt
        datetime updatedAt
    }

    RATINGS {
        int id PK
        int rating "1 to 5"
        int userId FK "CASCADE on delete"
        int storeId FK "CASCADE on delete"
        datetime createdAt
        datetime updatedAt
    }
```

### Key Constraints
- **`users.email` & `stores.email`**: Enforced unique at both API and database levels (`UNIQUE INDEX`).
- **`stores.ownerId`**: Nullable foreign key referencing `users.id` with `@unique` constraint (one store owner manages one store) and `ON DELETE SET NULL`.
- **`ratings (userId, storeId)`**: Composite unique index `@@unique([userId, storeId])` enabling atomic `upsert` when a user submits or modifies their rating for a store.

---

## Strict Form Validations (Frontend & Backend)

| Field | Rule |
| :--- | :--- |
| **Name** (Users & Stores) | Minimum **20** characters, Maximum **60** characters |
| **Address** | Required, Maximum **400** characters |
| **Password** | **8–16** characters, at least **1 uppercase letter (`[A-Z]`)**, and at least **1 special character (`[!@#$%^&*(),.?":{}|<>]`)** |
| **Email** | Valid standard email format (`unique` in database) |
| **Rating** | Integer from **1** to **5** |

Invalid payloads return **HTTP 400** with field-level `errors` from the API and display clear inline messages in the UI.

---

## Setup & Installation

### 1. Prerequisites
- Node.js `v18+` (tested on `v24.13.0`)
- PostgreSQL database (local or cloud, e.g., Prisma Postgres / Neon / Supabase)

### 2. Create the PostgreSQL Database (if running locally)
```sql
CREATE DATABASE store_rating_db;
```

### 3. Configure Environment Variables
Create `server/.env` from `server/.env.example`:
```bash
cp server/.env.example server/.env
```
Edit `server/.env` with your PostgreSQL credentials and JWT secret:
```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/store_rating_db"
JWT_SECRET="your-super-secret-jwt-key"
PORT=5000
```

Create `client/.env` from `client/.env.example`:
```bash
cp client/.env.example client/.env
```
Default `client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Install Dependencies, Run Migrations & Seed Database
```bash
# Install dependencies for both /server and /client
npm run install:all

# Generate Prisma Client & apply database migrations
cd server
npx prisma generate
npx prisma migrate deploy

# Seed initial accounts, stores, and sample ratings
npm run seed
```

### 5. Run the Application
Open two terminals (or run each command):
```bash
# Terminal 1 — Start Backend API (http://localhost:5000)
npm run dev:server

# Terminal 2 — Start Frontend App (http://localhost:5173)
npm run dev:client
```

### 6. Run Tests & Production Build
```bash
# Backend unit & API integration tests
npm run test:server

# Frontend production build
npm run build:client
```

---

## Pre-Seeded Demo Login Credentials

The Login page (`/login`) also provides **One-Click Demo Login** buttons for each role:

| Role | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| **System Admin (`ADMIN`)** | `System Administrator Lead` | `admin@storerate.com` | `Admin@1234` |
| **Store Owner 1 (`STORE_OWNER`)** | `Aarav Sharma Store Owner` | `owner1@storerate.com` | `Owner@1234` |
| **Store Owner 2 (`STORE_OWNER`)** | `Priya Nair Store Manager` | `owner2@storerate.com` | `Owner@1234` |
| **Normal User 1 (`USER`)** | `Rohan Verma Regular User` | `user1@storerate.com` | `User@1234` |
| **Normal User 2 (`USER`)** | `Ananya Patel Verified User` | `user2@storerate.com` | `User@1234` |
| **Normal User 3 (`USER`)** | `Vikram Singh Community User` | `user3@storerate.com` | `User@1234` |

---

## API Endpoint Reference

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Public Normal User sign-up (`Name`, `Email`, `Address`, `Password`)
- `POST /api/auth/login` — Unified login returning JWT and user role
- `GET /api/auth/me` — Restore authenticated user session
- `PATCH /api/auth/update-password` — Update password (`USER` and `STORE_OWNER` roles only)

### System Administrator (`/api/admin`, requires `ADMIN`)
- `GET /api/admin/dashboard` — Total users, stores, and ratings counts
- `GET /api/admin/users` — Filter (`name`, `email`, `address`, `role`) & sort (`sortBy`, `sortOrder`)
- `POST /api/admin/users` — Create `USER`, `ADMIN`, or `STORE_OWNER`
- `GET /api/admin/users/:id` — Detailed user profile + Store rating if `STORE_OWNER`
- `GET /api/admin/stores` — Filter (`name`, `email`, `address`) & sort (`name`, `email`, `address`, `rating`)
- `POST /api/admin/stores` — Register new store with optional `ownerId`
- `GET /api/admin/store-owners` — List `STORE_OWNER` accounts for store assignment

### Normal User (`/api/stores`, requires `USER`)
- `GET /api/stores` — Search (`name`, `address`) & sort (`name`, `address`, `rating`) with `userRating`
- `POST /api/stores/:storeId/rate` — Submit or modify a 1–5 rating (upsert on `(userId, storeId)`)

### Store Owner (`/api/owner`, requires `STORE_OWNER`)
- `GET /api/owner/dashboard` — Store average rating, total count, and sortable list of raters (`userName`, `userEmail`, `rating`, `date`)
