# Read docs/SPEC.md and docs/DESIGN.md. Build the Dashboard page at /: four cards from GET /api/summary (cost this week, average cost, hours spent, possible savings); show the week's dates with buttons for previous week, next week and this week; a department filter that changes both the cards and the meeting list; a list of all meetings, newest first (title, department, date, duration, cost, rating in words); mark async-friendly meetings "Could be an update"; live meetings show "Live now" with a link to /live/:id instead of a cost; delete with a confirmation, then refresh the cards and the list; clear loading, empty and error states with a Try again button; ignore a slow reply that arrives after the filter has changed; one column on phones, usable with only a keyboard. Do not change server code. Do not add Three.js or GSAP yet. Show me the plan first.

Plan: `6b2cb4e89fdaa47ee654eda1`
Repositories: Nancy727/meetcost

## Tasks

- [x] Add the dashboard's API calls
- [x] Add week, format and slow-reply helpers
- [x] Build the cards, week buttons and department filter
- [x] Build the meeting list
- [x] Add delete with a confirmation
- [x] Review and final checks

---

Written by code0 when the plan was approved. The plan itself lives outside this
repository — see `~/.code0/plans/` — because a plan can span repositories and is
not a source file. This note is the thread back to it.
