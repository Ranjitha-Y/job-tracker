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
Requires Node.js (LTS) and a MongoDB connection string (MongoDB Atlas free tier works).

```bash
git clone https://github.com/Ranjitha-Y/job-tracker.git
cd job-tracker/server
npm install
cd ../client
npm install
```
Create `server/.env` from `server/.env.example`:
```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=any_long_random_text
PORT=5000
```
If you use Atlas, allow your IP address under **Network Access**.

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
**7 tests pass**, covering registration and duplicate email, wrong password, missing token, application CRUD, invalid status, cross-user access, and the database safety guard.

## AI development experience (Code0)

I used the Code0 VS Code extension (CodeZero) in a chat with each edit and command
approved by me, so I read every diff before it was applied. I used Code0 to review
security, trace data flow, fix bugs and build the test suite. The initial project
scaffolding was written with another AI assistant, and I ran, tested, debugged and
reviewed everything myself.

| # | Task | Prompt to Code0 | What Code0 did | What I independently verified | Outcome |
|---|------|-----------------|----------------|-------------------------------|---------|
| 1 | Security review of `routes/auth.js` | "Review routes/auth.js for security and validation problems" | Ran a review with a sub-agent, read the auth route, middleware and JWT usage, and reported two LOW findings: permissive email validation, and a distinct response for existing emails (account enumeration) | I read both findings and checked them against my code. I accepted.| Two low-severity issues documented; no high-severity issues found |
| 2 | Understand the request flow | "Explain how a request travels from Dashboard.jsx to MongoDB" | Traced the path: Dashboard → `api.js` (JWT header) → Express routes → auth middleware → Mongoose → MongoDB, with file and line references | I compared the trace with my own files, including how the auth middleware sets `req.userId` and how every query filters by `user` | I can explain the full request path end to end |
| 3 | Friendly error when the server is down | "What happens in api.js if the server is down? Show a friendly message" | Its first attempt was not applied. In the second, it wrapped `fetch` in `try/catch`, throwing "We couldn't reach the server. Please try again.", and ran a production build | I reviewed the diff before allowing it, and checked that the 401 handling and error throwing were preserved. I stopped the backend and confirmed the message appeared | Users see a clear message instead of "Failed to fetch" |
| 4 | Fix stale search results (race condition) | "Fast typing in search may show results from an older request. Confirm whether this can happen, then make the smallest fix and explain it" | Confirmed that each search starts an independent request and an older response could overwrite newer results. Added a request counter (`useRef`) so only the latest request updates results or errors. Ran lint and build | I reviewed the diff and checked that the counter increments before the `await` and guards both the success and error paths. tested with Slow 4G in DevTools. | Outdated responses can no longer replace newer results. Lint reports one warning about the effect calling `load`, which already existed |
| 5 | API tests and app/server split | "Split server.js into app.js and server.js. Add Jest/Supertest tests. Tests must use only jobtracker_test and refuse to clear any other database…" | Plan mode could not edit my project because the repository was not registered in CodeZero, so I re-ran it as a direct edit. Code0 created `app.js`, slimmed `server.js`, added 7 tests and a guard that refuses to clear any database except `jobtracker_test`. Its first tests failed, so it switched to an in-memory MongoDB and tried several versions. It then found that Jest was breaking the database handshake and ran the app in a separate Node process instead | I ran `npm test` myself and all 7 tests passed. I reviewed the diff and the database guard. I confirmed my Atlas data was unchanged | 7 passing tests (register, duplicate email, wrong password, missing token, CRUD, invalid status, cross-user access, database guard) that cannot touch real data |

### Notes on working with Code0
- Code0's plan runner could not edit an unregistered repository, so I used direct chat with approval of each change.
- Its first test setups failed; I followed its debugging and reviewed the final working approach rather than accepting the first result.

## Known limitations
- No password reset or email verification
- Email validation is a simple pattern, and registering with an existing email returns a distinct message (low-severity findings from the Code0 review)
- No pagination
- No frontend tests; backend tests run the server in a separate process against an in-memory MongoDB, and the first run downloads a MongoDB binary (internet needed)
- Token stored in `localStorage`
- API URL is hardcoded to `localhost`

## ScreenShots
Login Page -
![Login page- ](image.png)
Register Page-
![Register Page-](image-1.png)
Application Adding page
![Application Adding page -](image-2.png)
Search -
![Search -](image-3.png)
Update -
![Update -](image-4.png)
Delete -
![Delete -](image-5.png)
