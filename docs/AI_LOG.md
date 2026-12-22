# AI development log

I used the Code0 VS Code extension with Claude Code as its coding agent. I also used Claude chat to plan the project, set up the tools, review Code0's output and help draft this log.

## Task 1: Server base

- **What I asked Code0:** To build only the server base from `docs/SPEC.md`: an Express app, a MongoDB connection, a health check and one central error handler. I asked for a plan before any code.
- **How it helped:** It wrote a plan for me to approve, built it on a separate branch and explained what each file does. It kept `app.js` separate from `server.js`, so the API can be tested without starting the server.
- **What I checked myself:** I ran the server and saw it connect to MongoDB. I opened `/api/health` and it reported the API as up and the database as connected. I opened an unknown address, `/api/wrong`, and got the standard `NOT_FOUND` error.
- **What went wrong:** The first run stopped before creating any files, because Code0 could not match the project to a repository. The project was only on my laptop and had no GitHub remote. I published it to GitHub and asked Code0 to resubmit the plan with the full repository name. The next run worked.
- **Final outcome:** The server base works and is merged into `main` (commit `60889e9`).
- **Known limitation:** If MongoDB is off when the server starts, the health check reports the database as disconnected, and the server must be restarted after MongoDB is started.

## Task 2: Cost, rating and savings calculations

- **What I asked Code0:** To write the calculation rules from `docs/SPEC.md` as pure functions, with Jest tests and no database or Express code.
- **How it helped:** It wrote four small functions in `server/services/meetingCalculations.js` and 17 tests. Keeping them separate from the API makes them quick to test and easy to reuse.
- **What I checked myself:** I ran the test suite. I also added a test of my own: an 11-minute status update for one person at 100 per hour must save 1.67. Rounding too early would give 1.66. All 18 tests pass.
- **What went wrong or what I changed:**
  - The first plan returned unrounded amounts such as 16.666. Before approving it, I asked for money to be rounded to 2 decimal places, once, at the end.
  - `npm audit` showed 2 critical vulnerabilities in the MongoDB driver used by Mongoose 8. I upgraded to Mongoose 9, which removed them.
- **Final outcome:** The calculations work and are ready for the meetings API.
- **Known limitation:** `npm audit` still lists 18 moderate issues in Jest's own packages. They are only used for testing, and the packages the app runs on have none.

<!-- Copy this block for each new task. Record only what really happened.

## Task N:
- **What I asked Code0:**
- **How it helped:**
- **What I checked myself:**
- **What went wrong or what I changed:**
- **Final outcome:**
-->
