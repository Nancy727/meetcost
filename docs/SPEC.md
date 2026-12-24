# MeetCost specification

## Scope
- Log a past meeting, or run one live with a timer.
- Three role presets with editable hourly rates: Intern 150, SDE 600, Manager 1200 (INR, sample values).
- Record decisions and action items.
- Dashboard: cost this week, average cost, hours spent, possible savings, meeting list, department filter, delete.
- Not included: login, editing, tags, custom roles, charts.

## Stack
client/ = React with Vite. server/ = Node.js, Express, Mongoose. Tests = Jest and Supertest.
Server folders: config, controllers, middleware, models, routes, services, tests.

## Rules (calculated on the server only)
- cost = sum(count x hourlyRate) x minutes / 60
- Money is rounded to 2 decimal places once, on the final result. Savings use exact values, not rounded ones.
- rating: high = a decision AND an action item with an owner; medium = only one of these; low = neither
- asyncFriendly = purpose is status-update or information, and there are no decisions
- potentialSaving = asyncFriendly ? max(0, cost - hourly group rate x 10 / 60) : 0
- A week is Monday to Sunday in Asia/Kolkata. Live meetings are excluded from the summary.
- Check: 2 interns, 4 SDEs, 1 manager for 45 minutes costs 2925. As a status update with no decisions, it saves 2275.

## Meeting model
title (3-100 characters), department, purpose (decision, planning, status-update, information, other),
attendees [{ role, count 1-500, hourlyRate above 0 }] (at least one), status (live, completed),
startedAt, endedAt, durationMinutes (1-480), decisions [text], actionItems [{ text, owner }],
totalCost, potentialSaving, rating, asyncFriendly.

## API
- POST /api/meetings: log a completed meeting
- POST /api/meetings/live: start a meeting; the server sets startedAt
- PATCH /api/meetings/:id/end: end it with outcomes; 409 if already ended.
  Under 1 minute counts as 1. Over 480 minutes needs a manually entered durationMinutes.
- GET /api/meetings?department=
- GET /api/meetings/:id: one meeting, live or completed; 400 for a malformed ID, 404 if not found
- DELETE /api/meetings/:id
- GET /api/summary?weekOf=YYYY-MM-DD&department=
- GET /api/health

Errors: { "error": { "code", "message", "fields" } } with status 400, 404, 409 or 500.

## Live timer
Elapsed time = now - startedAt. It must survive a page refresh and send no requests while ticking.
