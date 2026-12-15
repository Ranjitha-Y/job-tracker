# Job Application Tracker

A MERN app to track job applications: company, role, status and follow-up dates.

## Problem it solves
Job seekers lose track of where they applied and when to follow up.
This app keeps everything in one place.

## Features
- Register / login with JWT authentication, passwords hashed with bcrypt
- Add, edit, delete applications (status: Applied, Interview, Offer, Rejected)
- Search by company and filter by status
- Each user can only see and change their own data
- Validation and clear error messages (including "server unreachable")

## Tech stack
MongoDB (Atlas) · Express.js · React (Vite) · Node.js · Jest + Supertest

## Architecture
```
client/   React UI (components, api.js)
server/   Express API
  models/       Mongoose schemas (User, Application)
  routes/       auth.js, applications.js
  middleware/   JWT auth
  tests/        API tests
```
React → `api.js` → Express routes → Mongoose → MongoDB.

## Setup
Requires Node.js and a MongoDB connection string (Atlas or local).

```bash
git clone https://github.com/YOUR-USERNAME/job-tracker.git
cd job-tracker/server
npm install
```
Copy `.env.example` to `.env` and fill in your values.

## Run
```bash
# Terminal 1
cd server
npm start

# Terminal 2
cd client
npm install
npm run dev
```
Open the URL shown by Vite (usually http://localhost:5173).

## Tests
```bash
cd server
npm test
```
The tests use an in-memory MongoDB, so your real data is never touched.
The first run downloads a MongoDB binary and needs internet.
**7 tests pass.** [Add what they cover.]

## Screenshots
[Login] [Dashboard] [Test results]

## AI development experience (Code0)
[2-3 sentences: how you used Code0, that you used Normal mode and approved
each change, and that you also used another AI assistant.]

| # | Task | What Code0 did | What I verified | Outcome |
|---|------|----------------|-----------------|---------|
| 1 | Server-down message | Wrapped fetch in try/catch | Stopped the backend and saw the message | [your result] |
| 2 | Stale search results | Added request-ID check | [what you did] | [your result] |
| 3 | API tests | Split app.js/server.js, wrote 7 tests | Ran them, read the DB guard | 7 passing |
| 4 | [Auth review] | [what it found] | [what you changed] | [outcome] |

## Known limitations
- No password reset or email verification
- No pagination
- No frontend tests
- Token stored in localStorage
- API URL is hardcoded to localhost

## ScreenShots
Login page- 
![alt text](image.png)
Register Page-
![alt text](image-1.png)
Application Adding page -
![alt text](image-2.png)
Search -
![alt text](image-3.png)
Update -
![alt text](image-4.png)
Delete -
![alt text](image-5.png)
