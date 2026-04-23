# CampusConnect

CampusConnect is a full-stack campus productivity and collaboration web application. Students can track academic deadlines, browse internships and jobs, register for campus events, message peers in real time, and manage their profile. Administrators can approve content, manage users, and publish official notices.

## Tech stack

- **Frontend:** React 18 (Vite), React Router v6, Axios, Socket.io client, FullCalendar, Tailwind CSS, React Hot Toast, date-fns  
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT, bcrypt, Socket.io, Nodemailer (Ethereal in development), node-cron, multer, express-validator  

## Prerequisites

- [Node.js](https://nodejs.org/) 18+  
- **MongoDB** reachable at `localhost:27017` (see below if you see connection errors)

### Start MongoDB (pick one)

**Option A — Docker (simplest if you have [Docker Desktop](https://www.docker.com/products/docker-desktop/) for Windows):**

```bash
cd campusconnect
docker compose up -d
```

Or: `npm run mongo` (same as `docker compose up -d`).

**Option B — MongoDB installed as a Windows service:** Open Services, start **MongoDB**, or run `mongod` if you use a manual install.

**Option C — MongoDB Atlas:** Create a free cluster, copy the connection string, and set `MONGODB_URI` in `server/.env` (replace the local URL).

If MongoDB is not running, `npm run dev` will start Vite but the API will crash immediately with `ECONNREFUSED` on port 27017 — the browser will show “Cannot reach the server” because nothing is listening on port 5000.

## Setup

From the `campusconnect` directory:

```bash
npm run install-all
```

Copy environment files if needed:

- `server/.env` — already included for local development (adjust secrets for production).  
- `client/.env` — Vite API and Socket URLs.  

Seed the database with demo users, opportunities, events, and deadlines:

```bash
npm run seed
```

Start the API and the Vite dev server together:

```bash
npm run dev
```

- **Frontend:** http://localhost:5173  
- **Backend:** http://localhost:5000  

## Test accounts

These only work after **`npm run seed`** has succeeded (same MongoDB as in `server/.env`). If login says “Invalid credentials”, re-run the seed so the database matches this table.

To see whether any users exist in the database the server uses, run **`npm run db:users`** (MongoDB must be running). If the count is `0`, run **`npm run seed`** again.

| Role    | Email               | Password    |
|---------|---------------------|-------------|
| Admin   | admin@campusconnect.local | Admin123456 |
| Student | student1@campus.com | Student@123 |
| Student | student2@campus.com | Student@123 |
| Student | student3@campus.com | Student@123 |

Password reset emails use an Ethereal test inbox; after triggering “Forgot password”, check the server console for the message preview URL.

## Project layout

- `client/` — React application  
- `server/` — Express API, models, cron jobs, Socket.io handlers  
- `.env.example` — template for environment variables  

## Scripts

| Command              | Description                                      |
|----------------------|--------------------------------------------------|
| `npm run install-all`| Install root, server, and client dependencies   |
| `npm run dev`        | Run server (nodemon) and client (Vite) together |
| `npm run seed`       | Populate MongoDB with demo data                 |
| `npm run db:users`   | List users in the DB (verify seed / same URI)   |
| `npm run server`     | API only                                        |
| `npm run client`     | Frontend only                                   |
