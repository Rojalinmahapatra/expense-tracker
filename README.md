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
| GET    | `/expenses`             | List expenses. Optional `?category=Food&month=2026-12` |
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
git clone <your-repo-url>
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

**Manual test checklist** (run against the real app + MongoDB):

- [ ] Add a valid expense and see it in the list and total
- [ ] Try to add an empty title, amount 0, negative amount and see the error messages
- [ ] Edit an expense and see the list and summary update
- [ ] Delete an expense (confirm dialog) and see it disappear
- [ ] Filter by category, by month, and both; clear filters
- [ ] Stop the backend and reload: an error with a Retry button appears
- [ ] `GET /api/expenses/not-an-id`-style bad ids return 400 (try `PUT /api/expenses/123`)

## Screenshots / demo

> TODO: add screenshots here (for example `docs/home.png`) and a link to a short demo video.

## AI development experience (Code0)

> TODO: fill this section in with your own real experience. Describe only what you actually did.
> Use 3 to 5 entries in this format:

### 1. <Task, e.g. "Generated the Express route and controller structure">
- **What I asked Code0:** ...
- **How it helped:** ...
- **What I verified myself:** (for example: ran the endpoint in Postman, read every line, checked the status codes)
- **Outcome:** ...

### 2. <Task>
- **What I asked Code0:** ...
- **How it helped:** ...
- **What I verified myself:** ...
- **Outcome:** ...

### 3. <Task>
- **What I asked Code0:** ...
- **How it helped:** ...
- **What I verified myself:** ...
- **Outcome:** ...

## Known limitations

- No user accounts or authentication: all expenses are shared in one list.
- No pagination: the list loads every expense that matches the filter.
- The summary shows all-time totals and does not follow the category/month filter (the "Shown" total next to the filters does).
- Amounts are stored as floating-point numbers; money amounts are rounded to 2 decimals in the summary. A production app would store integer paise.
- Dates are stored and displayed in UTC.
- API tests mock the database layer; there are no automated end-to-end tests against a real MongoDB or in the browser.
- Single currency (INR).

## Possible improvements

- User authentication (JWT) and per-user expenses
- Pagination and search
- Charts and monthly trends
- Docker Compose for one-command setup
- CI pipeline running the tests on every push
