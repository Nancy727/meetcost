# Code0 tasks, in order

Send one task at a time. Before the next one: read the code, run it, test it, commit it, and fill in AI_LOG.md.

1. **Server base.** Read docs/SPEC.md. Create server/ with Express, a MongoDB connection from an environment variable, .env.example, GET /api/health and one central error handler. Nothing else. Explain each file.
2. **Calculations.** Following docs/SPEC.md, create a service with pure functions for cost, rating and savings. Add Jest tests, including the 45-minute example and a 5-minute status update that saves 0.
3. **Meetings API.** Add the Meeting model, validation, and the create, start live, end, list and delete routes. Ignore any cost or rating sent by the client.
4. **Weekly summary.** Add GET /api/summary using aggregation, with weeks from Monday to Sunday in Asia/Kolkata. Return zeros for an empty week.
5. **API tests.** Add Supertest tests with an in-memory MongoDB: valid create, missing attendees, bad ID, ending twice, and the summary total.
6. **Meeting form.** Create client/ with React and Vite, one API client file, and a form that keeps its data and shows field errors when a request fails.
7. **Live timer.** Add the running cost and the End meeting step. The timer must be correct after a refresh.
8. **Dashboard.** Add four number cards, the meeting list, department filter, delete with confirmation, and loading, empty and error states.
9. **Review.** Review the whole project for bugs, repeated code and missing error handling. List the problems first; do not change anything yet.
