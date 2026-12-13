# Expense Tracker (MERN)

A small full-stack web app to record daily expenses, see where money goes, and filter spending by category or month.

**Problem it solves:** people lose track of where their money goes. This app gives a simple place to log expenses and see totals per category at a glance.

> Built as a technical assessment for the Software Developer Intern role at Frigga Cloud.

## Features

- Add, edit and delete expenses (title, amount, category, date, optional note)
- Filter the list by category and/or month
- Summary panel: total spent and a per-category breakdown with bars
- Validation on both client (instant feedback) and server (source of truth)
- Clear loading, empty and error states (including "server not reachable" with a Retry button)
- Responsive layout (works on phone widths)

## Technologies

| Layer    | Tech                                   |
| -------- | -------------------------------------- |
| Database | MongoDB (Atlas or local) + Mongoose    |
| Backend  | Node.js, Express.js                    |
| Frontend | React 19 (Vite), Axios                 |
| Testing  | Jest, Supertest                        |

## Architecture

```
React (Vite)  --HTTP/JSON-->  Express API  --Mongoose-->  MongoDB
 components                   routes
 api layer (axios)            controllers
                              middleware (validation, errors)
                              models
```

```
expense-tracker/
├── server/
│   ├── config/db.js                  # MongoDB connection
│   ├── models/Expense.js             # Mongoose schema + validation rules
│   ├── controllers/expenseController.js  # CRUD + summary logic
│   ├── routes/expenseRoutes.js       # URL -> controller mapping
│   ├── middleware/
│   │   ├── errorHandler.js           # 404 + central error -> JSON
│   │   └── validateObjectId.js       # rejects malformed ids with 400
│   ├── tests/                        # Jest tests
│   ├── app.js                        # Express app (no listen, so it is testable)
│   └── server.js                     # connects to DB, then starts listening
└── client/
    ├── src/
    │   ├── api/expenseApi.js         # all HTTP calls + error message helper
    │   ├── components/               # ExpenseForm, ExpenseList, Filters, Summary
    │   ├── utils/format.js           # formatting + client-side validation
    │   └── App.jsx                   # state and data loading
    └── vite.config.js                # dev proxy: /api -> localhost:5000
```

**Design decisions**

- `app.js` and `server.js` are separate so tests can import the app without opening a port or database.
- Controllers whitelist the fields they accept (`pickFields`), so clients cannot set arbitrary fields.
- One central error handler turns Mongoose validation errors, bad ids and malformed JSON into clean `400` responses.
- Database `PUT` uses `runValidators: true` so updates are validated too, not only creates.
- The Vite dev server proxies `/api` to the backend, so there are no CORS problems in development.

## API

Base URL: `http://localhost:5000/api`

| Method | Endpoint                | Description                                    |
| ------ | ----------------------- | ---------------------------------------------- |
| GET    | `/health`               | Health check                                   |
| GET    | `/expenses`             | List expenses. Optional `?category=Food&month=2026-12&sort=amount_desc` (or `amount_asc`; default newest first) |
| POST   | `/expenses`             | Create an expense                              |
| PUT    | `/expenses/:id`         | Update an expense                              |
| DELETE | `/expenses/:id`         | Delete an expense                              |
| GET    | `/expenses/summary`     | Total and per-category totals                  |

**Validation rules**

- `title`: required, 2 to 100 characters
- `amount`: required, number greater than 0
- `category`: one of Food, Travel, Bills, Shopping, Other (default Other)
- `date`: valid date (default today)
- `note`: optional, up to 300 characters

**Error format**

```json
{ "success": false, "message": "Validation failed", "errors": ["Amount must be greater than 0"] }
```

Status codes used: `200`, `201`, `400` (validation, bad id, bad JSON, bad month), `404` (not found), `500` (server error).

## Setup and installation

**Prerequisites:** Node.js 18+ and a MongoDB database. The easiest option is a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (or a local MongoDB).

```bash
# 1. Clone
git clone https://github.com/Rojalinmahapatra/expense-tracker.git
cd expense-tracker

# 2. Backend
cd server
npm install
cp .env.example .env        # then edit .env and set MONGO_URI

# 3. Frontend (in a second terminal)
cd client
npm install
```

In MongoDB Atlas: create a free cluster, create a database user, under **Network Access** allow your IP, then copy the connection string into `MONGO_URI` in `server/.env`.

## Running the application

```bash
# Terminal 1 - API on http://localhost:5000
cd server
npm run dev        # or: npm start

# Terminal 2 - UI on http://localhost:5173
cd client
npm run dev
```

Open http://localhost:5173.

## Testing

```bash
cd server
npm test
```

- `tests/model.test.js` checks the real Mongoose validation rules (required fields, amount limits, enum, dates).
- `tests/expenses.test.js` tests every endpoint with Supertest: status codes, response shape, filters, invalid ids, malformed JSON, 404s and database failure. The Mongoose model is mocked in these tests, so they run without a database.
- Currently 38 tests (14 model, 24 API) all pass.

**Manual test checklist** (run against the real app + MongoDB):

- [ ] Add a valid expense and see it in the list and total
- [ ] Try to add an empty title, amount 0, negative amount and see the error messages
- [ ] Edit an expense and see the list and summary update
- [ ] Delete an expense (confirm dialog) and see it disappear
- [ ] Filter by category, by month, and both; clear filters
- [ ] Stop the backend and reload: an error with a Retry button appears
- [ ] `GET /api/expenses/not-an-id`-style bad ids return 400 (try `PUT /api/expenses/123`)

## Screenshots / demo

| Dashboard (dark mode) | Validation error | Category filter |
|---|---|---|
| ![Home](docs/home.png) | ![Validation](docs/validation.png) | ![Filter](docs/filter.png) |

## AI development experience (Code0)

I used the Code0 VS Code extension for these tasks. For each one I read the result and tested it myself before keeping it.

### 1. Understanding the expense controller
- **What I asked Code0:** To explain `expenseController.js` step by step.
- **How it helped:** It explained the flow of each function: `pickFields`, `runValidators: true` on updates, `next(err)` and the central error handler.
- **What I verified myself:** I read the controller and checked each point against the code. I tested bad input in the app and confirmed validation errors come back as 400.
- **Outcome:** I can explain why updates need `runValidators: true` (Mongoose skips validators on updates by default).

### 2. Adding model validation tests
- **What I asked Code0:** To add edge-case tests for the Expense model.
- **How it helped:** It added two tests: a title made only of spaces is rejected, and an amount of 0.01 is accepted.
- **What I verified myself:** I read both tests, ran `npm test` and checked the diff with `git diff`.
- **Outcome:** Model tests went from 12 to 14 and all passed.

### 3. Adding a sort option to the API
- **What I asked Code0:** To add `?sort=amount_desc` and `?sort=amount_asc` to `GET /api/expenses`, with tests.
- **How it helped:** It changed `getExpenses`, kept newest-first as the default, returned 400 for an invalid sort value and added 5 tests.
- **What I verified myself:** I reviewed the diff, ran all tests (38 passed) and opened `/api/expenses?sort=amount_desc` in the browser against the real database. The amounts came back in descending order.
- **Outcome:** The sort works in the API. The frontend does not have a sort button yet.

### 4. Reviewing `App.jsx` for bugs
- **What I asked Code0:** To review `client/src/App.jsx` for bugs and missing error handling, without changing code.
- **How it helped:** It listed 8 possible issues.
- **What I verified myself:** I checked each one in the code. I **accepted** the race condition on fast filter changes (no request cancellation), stale data staying visible after a failed load, and the missing sort UI. I **rejected** the claim that returning `true` after a failed refresh is a bug, because the expense is already saved and the refresh error is shown with a Retry button.
- **Outcome:** I did not change the code. I added the race condition to Known limitations.

## Known limitations

- No user accounts or authentication: all expenses are shared in one list.
- No pagination: the list loads every expense that matches the filter.
- The summary shows all-time totals and does not follow the category/month filter (the "Shown" total next to the filters does).
- Amounts are stored as floating-point numbers; money amounts are rounded to 2 decimals in the summary. A production app would store integer paise.
- Dates are stored and displayed in UTC.
- API tests mock the database layer; there are no automated end-to-end tests against a real MongoDB or in the browser.
- Single currency (INR).
- Changing filters quickly can briefly show stale results, because requests are not cancelled.
- The sort option exists in the API only; the UI has no sort control yet.

## Possible improvements

- User authentication (JWT) and per-user expenses
- Pagination and search
- Charts and monthly trends
- Docker Compose for one-command setup
- CI pipeline running the tests on every push
