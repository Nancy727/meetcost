# Build the Live meeting page at /live/:id: GET /api/meetings/:id with 400/404, API tests and SPEC line; title, department, people, large running cost, elapsed time from now minus startedAt; End meeting form reusing OutcomeFields then MeetingResult; ask for real duration if over 480 minutes; show result if already ended; loading/not found/server off messages; empty PennyStage panel receiving cost, perMinute, status; friendly start time and purpose messages on New meeting page. No Three.js or GSAP. Plan first.

Plan: `6b2cae0c9fdaa47ee654eb05`
Repositories: Nancy727/meetcost

## Tasks

- [x] Add GET /api/meetings/:id
- [x] Add the get and end requests
- [x] Add the live meeting calculations and formats
- [x] Show friendly start time and purpose messages
- [x] Show the live meeting with its timer
- [x] End the meeting from the page
- [x] Run every check and review the change

---

Written by code0 when the plan was approved. The plan itself lives outside this
repository — see `~/.code0/plans/` — because a plan can span repositories and is
not a source file. This note is the thread back to it.
