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

## Task 3: Meetings API

- **What I asked Code0:** To add the Meeting model, validation, and routes to create, start, end, list and delete meetings. I asked it to reuse the calculation functions and ignore any cost or rating sent by the client.
- **How it helped:** It listed its assumptions in the plan, such as requiring a timezone on start times. It also made ending a meeting a single database step, so two requests at the same moment cannot both succeed.
- **How it was checked:** I used Claude chat to review the code and run 18 API checks on a separate copy with a real MongoDB database. They covered fake costs, invalid input, ending a meeting twice, filtering and deleting. All passed.
- **What went wrong:** Code0 could not match the short name `meetcost` to my repository, so it worked on `main` and asked permission for each file. I approved the files one at a time. For task 4, I gave the full name `Nancy727/meetcost`, and it created a branch as expected.
- **Final outcome:** The meetings API works and is on `main` (commit `17e422c`).
- **Known limitation:** The department filter is case-sensitive, so "HR" and "hr" are treated as different departments.

## Task 4: Weekly summary

- **What I asked Code0:** To add `GET /api/summary` with MongoDB aggregation, using weeks from Monday to Sunday in India time.
- **How it helped:** It put the week dates in their own function and added 6 tests for it, including the seconds around Monday midnight and a week that crosses the year end.
- **How it was checked:** The test suite has 24 passing tests. I used Claude chat to check the totals against a real MongoDB database, with meetings placed at the exact start and end of a week, and to confirm the meetings API still worked.
- **Final outcome:** The endpoint returns correct totals, zeros for an empty week, and a 400 error for an invalid date.
- **Known limitation:** An average that lands exactly on half a paisa can round down, because of how JavaScript stores decimals. The difference is at most 0.01.

## Task 5: API tests

- **What I asked Code0:** To test the API with Supertest and a temporary in-memory MongoDB, without touching the real database or changing application code.
- **How it helped:** It wrote 14 API tests. The expected values are plain numbers from the spec, not results from the app's own functions, so a wrong formula cannot hide a bug.
- **What went wrong:** Jest blocks a type of import that the MongoDB driver uses, so the connection failed at first. Code0 fixed it by passing the missing module in through the test's connection settings.
- **How it was checked:** All 38 tests in the project pass. I used Claude chat to review the test code and run the suite on a separate copy.
- **Final outcome:** One command, `npm test`, now checks the calculations, the week dates and every meeting route.

## Task 6: React app and New meeting page

- **What I asked Code0:** To create the React app from `docs/DESIGN.md` and build the New meeting page, for both live and past meetings.
- **How it helped:** It kept the form's rules in plain functions, separate from React, so they could be tested directly. It also matched each server error to the right row, because roles with 0 people are not sent.
- **How it was checked:** The 11 client tests pass. I used Claude chat to try the page in a real browser on a separate copy: the 45-minute example, an empty form, the server being off, starting a live meeting, a double click and a phone-sized screen. All worked.
- **Final outcome:** Meetings can be logged or started from the browser. If a request fails, the form keeps everything that was typed.
- **Known limitation:** Some server messages are technical, such as the one for a missing start time. Friendlier wording is part of the next task.

## Task 7: Live meeting page

- **What I asked Code0:** To build the live timer with a running cost, a form for ending the meeting, and one new API route to load a single meeting.
- **How it helped:** It works out the elapsed time from the saved start time on every tick instead of counting seconds, so a refresh or a sleeping laptop cannot make it wrong. It also handled a case I had not listed: a meeting that was already ended in another tab.
- **How it was checked:** All 42 server tests and 24 client tests pass. I used Claude chat to try the page in a real browser on a separate copy: ticking without any requests, refreshing, ending with a High rating, the server going off, two tabs, a 9-hour meeting, wrong links and a phone-sized screen. All worked.
- **What went wrong:** A stray letter typed at the end of a test file would have made the tests fail. Code0 noticed it while planning, and it was removed before the build.
- **Final outcome:** A meeting can be started, watched and ended in the browser, and the server still sets the final cost.
- **Known limitation:** The running cost uses the computer's own clock, so a wrong clock shows a wrong estimate. The final cost uses the server's clock. Meetings shorter than 1 minute are charged as 1 minute.

## Task 8: Dashboard

- **What I asked Code0:** To build the dashboard from the existing API: weekly cards, week buttons, a department filter, the meeting list and delete with a confirmation.
- **How it helped:** It wrote one small hook that loads data and ignores replies that arrive too late, and used it for both the cards and the list. It also kept keyboard users in mind: the delete dialog starts on Cancel and returns the focus when it closes.
- **How it was checked:** All 36 client tests pass. I used Claude chat to try the page in a real browser on a separate copy: weekly totals, changing week and department, a slow reply, deleting, the server going off, and a phone-sized screen. All worked.
- **What went wrong:** The Code0 panel froze when it reopened a very long session, and my approval was not saved. Reloading VS Code fixed it. I now start a new session for each task.
- **Final outcome:** The dashboard shows each week's cost and the meetings behind it.
- **Known limitation:** The list shows every meeting at once. A team with hundreds of meetings would need pages.

## Task 9: Penny and the coin jar

- **What I asked Code0:** To build a 3D character and coin jar from `docs/PENNY.md`, with moods, falling coins, endings and a flat version for browsers without 3D.
- **How it helped:** It put the rules for moods, coins and landing places in plain functions with tests, and shared them between the 3D and flat drawings so both always match.
- **How it was checked:** All client tests pass. I used Claude chat to try the moods, a live meeting, reduced motion and a browser without 3D, on a separate copy.
- **What went wrong:** My Code0 usage limit ran out during its last review step. The site also seemed broken, but only because the development server was not running.
- **Final outcome:** Penny reacts to the cost during a live meeting and to the rating when it ends.
- **Known limitation:** The 3D files are about 250 kB compressed. They load after the page is usable.

## Finishing work: done with Claude chat, not Code0

My Code0 limit had run out, so I asked Claude chat to finish the project. It wrote:

- pink cheeks for Penny, brighter coins, a small waving Penny on the dashboard, counting numbers, page titles and an icon
- `npm run setup`, `npm run dev` and `npm run seed`, which adds sample meetings
- the production setup, where Express also sends the built website, with tests, and `render.yaml` for hosting
- a database connection that keeps trying, so the restart described under Task 1 is no longer needed
- the README and its screenshots

It ran all 99 tests on a separate copy, and checked the finished version in a browser.

## Final redesign: done with Freebuff, not Code0

I used Freebuff, another AI coding tool, for the last frontend change (commit `1affe01`). It added the home page with the coin, Cost Buddy, the chat helper, everyday cost comparisons, sounds, the receipt, the efficiency score, the currency switch, Zen mode and the command menu.

- **How it was checked:** I used Claude chat to run all 99 tests again on a separate copy, and to start, refresh and end a live meeting in a real browser. All passed without errors.
- **Known limitation:** These new features have no automated tests of their own yet.

<!-- Copy this block for each new task. Record only what really happened.

## Task N:
- **What I asked Code0:**
- **How it helped:**
- **What I checked myself:**
- **What went wrong or what I changed:**
- **Final outcome:**
-->
