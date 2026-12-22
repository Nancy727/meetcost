# AI development log

I used the Code0 VS Code extension with Claude Code as its coding agent. I also used Claude chat to plan the project, set up the tools, review Code0's output and help draft this log.

## Task 1: Server base

- **What I asked Code0:** To build only the server base from `docs/SPEC.md`: an Express app, a MongoDB connection, a health check and one central error handler. I asked for a plan before any code.
- **How it helped:** It wrote a plan for me to approve, built it on a separate branch and explained what each file does. It kept `app.js` separate from `server.js`, so the API can be tested without starting the server.
- **What I checked myself:** I ran the server and saw it connect to MongoDB. I opened `/api/health` and it reported the API as up and the database as connected. I opened an unknown address, `/api/wrong`, and got the standard `NOT_FOUND` error.
- **What went wrong:** The first run stopped before creating any files, because Code0 could not match the project to a repository. The project was only on my laptop and had no GitHub remote. I published it to GitHub and asked Code0 to resubmit the plan with the full repository name. The next run worked.
- **Final outcome:** The server base works and is merged into `main` (commit `60889e9`).
- **Known limitation:** If MongoDB is off when the server starts, the health check reports the database as disconnected, and the server must be restarted after MongoDB is started.

<!-- Copy this block for each new task. Record only what really happened.

## Task N:
- **What I asked Code0:**
- **How it helped:**
- **What I checked myself:**
- **What went wrong or what I changed:**
- **Final outcome:**
-->
