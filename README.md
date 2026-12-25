# MeetCost

**See what a meeting costs while it is happening, and whether it produced anything.**

Calendars show how long a meeting takes, but not what it costs. Seven people in a 45-minute status call can use ₹2,925 of paid time, and nobody sees that number. MeetCost shows it live, rates each meeting by its outcomes, and points out the ones that could have been a written update.

**Live demo:** https://meetcost-wwz2.onrender.com

The free server sleeps when nobody is using it, so the first visit can take about a minute. The meetings in it are invented. Please add only sample data.

![Dashboard with weekly cost, average cost, hours and possible savings](docs/images/dashboard.png)

## Features

- **Live meeting:** a running cost and timer that stay correct after a refresh.
- **Penny and the coin jar:** a small 3D scene where one coin falls for each ₹25. Penny gets worried as the cost rises, celebrates a useful meeting and falls asleep after one with no outcome.
- **Cost Buddy:** a small character on the dashboard and live page whose mood follows the cost.
- **Past meetings:** log a finished meeting and see its cost at once.
- **Outcome rating:** High, Medium or Low, based on decisions and action items with an owner.
- **Possible savings:** how much a status update or announcement would have saved as a written message.
- **Weekly dashboard:** total cost, average cost, hours and savings, with week buttons and a department filter.
- **Meeting receipt:** a summary of a finished meeting that you can copy or download as an image, with a playful efficiency score.
- **Everyday comparisons and currencies:** the cost shown as chai, lattes or team lunches, and in rupees, dollars or euros.
- **Chat helper:** answers simple questions about costs from the app's own data. It follows fixed rules in the browser and does not use an AI service.
- **Quick controls:** a command menu (Ctrl+K), a Zen mode with only the timer and cost, optional sounds and a switch that pauses 3D.
- **Clear errors:** messages appear under the right field, and nothing typed is lost if a request fails.

| Live meeting | New meeting |
| --- | --- |
| ![Live meeting with Penny looking worried beside a jar of coins](docs/images/live-meeting.png) | ![New meeting form with a cost estimate](docs/images/new-meeting.png) |

<img src="docs/images/phone.png" alt="The dashboard on a phone" width="260">

## Technologies

| Part | Used |
| --- | --- |
| Website | React 19, React Router, Vite, Three.js with React Three Fiber and Drei, Framer Motion, GSAP |
| API | Node.js, Express 5 |
| Database | MongoDB with Mongoose |
| Tests | Jest, Supertest, an in-memory MongoDB, and Node's built-in test runner |
| Hosting | Render for the API and website, MongoDB Atlas for the database |

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    P[Pages] --> A[API client]
    P --> S[Penny scene, loaded separately]
  end
  subgraph Server
    R[Routes] --> V[Validation] --> C[Controllers]
    C --> K[Calculations and week dates]
    C --> M[Meeting model]
    E[Error handler]
  end
  A -- JSON --> R
  M --> D[(MongoDB)]
```

```text
client/src/   pages, components, one API client, and plain functions for the form, timer and Penny
server/       routes, middleware, controllers, services, models, scripts and tests
docs/         specification, design guides and the AI development log
```

Main decisions:

- **The server sets every final number.** A cost or rating sent by the browser is ignored, so results cannot be faked. The browser only shows estimates.
- **The timer never counts seconds.** It works out the time from the saved start time, so a refresh or a sleeping laptop cannot make it wrong, and it sends no requests while running.
- **Ending a meeting is one database step.** If two people end it at the same moment, only one succeeds.
- **Weeks run Monday to Sunday in India time,** wherever the server is.
- **Money is rounded once, at the end.**

The full rules are in [docs/SPEC.md](docs/SPEC.md).

## Setup

You need [Node.js](https://nodejs.org) 20.19 or later and [MongoDB](https://www.mongodb.com/try/download/community) running on your computer.

```bash
git clone https://github.com/Nancy727/meetcost.git
cd meetcost
npm run setup
```

Then create the settings file. It uses the MongoDB on your computer. To use MongoDB Atlas instead, put your own connection string in `server/.env`, which is never uploaded to GitHub.

```bash
# Windows PowerShell
Copy-Item server/.env.example server/.env

# macOS or Linux
cp server/.env.example server/.env
```

## Run

```bash
npm run dev
```

Open http://localhost:5173. This starts the API and the website together. Press Ctrl+C to stop both.

| Command | What it does |
| --- | --- |
| `npm run seed` | Adds six sample meetings, if there are none yet |
| `npm test` | Runs all server and website tests |
| `npm run build`, then `npm start` | Runs the finished version at http://localhost:5000 |

In development, http://localhost:5173/penny shows every mood Penny has.

## Hosting

The live demo is one Render web service. [render.yaml](render.yaml) describes the setup. Express answers the API and also sends the built website, so both share one address. The data is in MongoDB Atlas, and its connection string is kept out of the repository. https://meetcost-wwz2.onrender.com/api/health shows whether the API and database are working.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/meetings` | Log a finished meeting |
| POST | `/api/meetings/live` | Start a live meeting |
| PATCH | `/api/meetings/:id/end` | End it and calculate the results |
| GET | `/api/meetings?department=` | List meetings, newest first |
| GET | `/api/meetings/:id` | Get one meeting |
| DELETE | `/api/meetings/:id` | Delete a meeting |
| GET | `/api/summary?weekOf=&department=` | Totals for one week |
| GET | `/api/health` | Check the API and the database |

## Testing

There are 99 automated tests: 49 for the server and 50 for the website. They cover the calculations, validation, every API route, week dates around midnight, the form, the timer and Penny's rules. After the last redesign, the full suite was run again, and a live meeting was started, refreshed and ended in a real browser. The dashboard was also checked on a phone-sized screen.

## AI development experience

I built most of MeetCost with the [Code0](https://marketplace.visualstudio.com/items?itemName=frigga.code0) VS Code extension, with Claude Code as its agent. For each task I described what I wanted, read Code0's plan, approved it, and let it build on its own branch.

| Task with Code0 | How it helped | What was checked | Outcome |
| --- | --- | --- | --- |
| Cost calculations | Wrote small, separate functions and their tests | I asked for money to be rounded before approving the plan, and added my own test for rounding too early | 18 calculation tests |
| Meetings API | Listed its assumptions, and made ending a meeting safe when two people do it at once | API checks against a real MongoDB database, including fake costs and double endings | Five routes with clear errors |
| API tests | Used plain expected numbers, so a wrong formula cannot hide | The whole suite was run again on a separate copy | One command tests every route |
| Live meeting page | Based the timer on the start time, and handled a meeting ended in another tab | Refresh, two tabs, a 9-hour meeting and the server being off, in a browser | A timer that stays right |
| Penny in 3D | Built the character, jar and falling coins from simple shapes, with a flat drawing as a backup | Every mood, reduced motion and a browser without 3D | The part people remember |

Things that went wrong, and what I learned:

- Code0 could not start until the project was on GitHub and I gave it the full repository name.
- The first database package had two critical security warnings, so I upgraded it.
- Very long Code0 sessions became slow. A new session for each task worked better.

**Other AI help:** I used Claude chat to plan the project, review Code0's work, run many of the checks above and draft the documentation. My Code0 usage limit ran out near the end, so Claude chat also wrote the sample data, hosting setup and this README. I then used Freebuff, another AI coding tool, for the final redesign: the home page, Cost Buddy, chat helper, receipt, currencies, sounds, Zen mode and command menu. The [AI development log](docs/AI_LOG.md) says which tool did what for every task.

## Known limitations

- There is no login, so anyone with the link can add, end or delete meetings. Use sample data only.
- Hourly rates are averages for a role, not real salaries.
- The rating shows whether a meeting produced something, not its financial return.
- Possible savings assume that each person needs 10 minutes to read an update.
- Dollar and euro amounts use fixed example rates, not live ones. Costs are always saved in rupees.
- The features added in the final redesign, such as the chat helper and receipt, have no automated tests of their own yet.
- The meeting list has no pages, so it would be slow with thousands of meetings.
