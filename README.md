# Sweety – Blood Glucose Tracker

Sweety is a React app with a Node.js and Express API backed by PostgreSQL. Register or sign in to manage your own readings. The API uses bcrypt for passwords and a signed JWT for authenticated requests.

## Features

| Area | What you can do |
| --- | --- |
| Account | Register with a name, email address and password. Sign in to access your own records and sign out to end the session. |
| Daily dashboard | Select a date, review the day's statistics and see readings in time-slot order. |
| Reading log | Add a reading, change its date, slot or value, or confirm deletion. Filter by date or browse paginated history. |
| Reports | Compare the count, average, lowest and highest values for three calendar periods. Empty periods show a message and no invented values. |
| Charts | Follow each slot across recorded dates in the month-to-date and monthly reports using Recharts. |

### Reading rules

Use a date no later than today and a whole number from **40 to 600 mg/dL**, inclusive. Each date allows one entry in each of four slots — morning (fasting), after breakfast, after lunch and after dinner. The form shows validation errors for missing or invalid values, future dates, duplicate slots and a fifth reading. An existing entry can still be edited on a full day.

### Report periods

For a selected date of **15 October 2026**, the inclusive ranges are shown below.

| Report | Dates covered |
| --- | --- |
| Daily | 15 October 2026, with every recorded slot |
| Month-to-date | 1–15 October 2026 |
| Monthly | 1–30 September 2026, the previous calendar month |

The average uses individual readings and is rounded to one decimal place.

## Screenshots

These screenshots use the seeded demo account. Select an image to view it at full size.

| Sign in | Daily dashboard |
| --- | --- |
| [![Sign-in form](screenshots/login.png)](screenshots/login.png) | [![Daily readings and summary](screenshots/daily.png)](screenshots/daily.png) |
| **Reading validation** | **Reading history** |
| [![Out-of-range value error](screenshots/validation.png)](screenshots/validation.png) | [![Paginated readings](screenshots/readings.png)](screenshots/readings.png) |
| **Month-to-date report** | **Previous month report** |
| [![First 15 days of December](screenshots/mtd.png)](screenshots/mtd.png) | [![All 31 days of December](screenshots/monthly.png)](screenshots/monthly.png) |

## Stack

| Layer | Tools |
| --- | --- |
| Client | React, React Router, Vite, Tailwind CSS, Axios, Recharts |
| API | Node.js, Express, express-validator, bcrypt, JSON Web Tokens |
| Database | PostgreSQL with the pg driver and [SQL schema](database/schema.sql) |
| Testing | Jest, Supertest, Vitest, React Testing Library, Playwright Core |
| Local containers | Docker Compose with app and PostgreSQL health checks |

## Configuration

| File to copy | Variables | Purpose |
| --- | --- | --- |
| [.env.example](.env.example) | DB_PASSWORD, JWT_SECRET, APP_PORT | Docker Compose settings in the root .env |
| [server/.env.example](server/.env.example) | PORT, CLIENT_URL, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, JWT_SECRET, JWT_EXPIRES_IN, TEST_DB_NAME | Local API, browser origin, database connection, session lifetime and test database |
| [client/.env.example](client/.env.example) | VITE_API_URL | Optional development API base URL, including /api |

Keep local .env files private. Choose either Docker Compose or the manual installation below.

## Run with Docker Compose

Install Docker Desktop with Linux containers or Docker Engine with Compose. Run these commands from the repository root. On first use, copy .env.example to .env and replace both placeholders with different random values. Use at least 32 characters for JWT_SECRET. If Node is installed, run the following command once for each secret.

```sh
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

```sh
docker compose up -d --build --wait
docker compose exec -T app npm run seed
```

Open [Sweety](http://127.0.0.1:5000). Compose initializes database/schema.sql in a separate PostgreSQL volume on first startup. Keep the root .env file between runs. Use `docker compose stop` to pause. Stop Compose before starting a local API on the same port.

## Install and run without Docker

Use Node.js 24, npm and PostgreSQL 17 or later. From the repository root, install dependencies and create the databases with a local PostgreSQL role that can create databases.

```sh
npm ci --prefix server
npm ci --prefix client
createdb -U postgres sweety
createdb -U postgres sweety_test
psql -U postgres -d sweety -v ON_ERROR_STOP=1 -f database/schema.sql
```

Copy server/.env.example to server/.env. Set the database credentials, the matching database names and a random JWT_SECRET as described above. The defaults assume a local PostgreSQL server on port 5432. The API reads server/.env when started via npm. The optional client/.env.example shows how to override the development API address.

Run the API and the React development server in separate terminals.

```sh
npm --prefix server run seed
npm --prefix server run dev
```

```sh
npm --prefix client run dev
```

Open [the development client](http://localhost:5173). For a single server, leave VITE_API_URL unset, run `npm --prefix client run build` and then `npm --prefix server start`. Open http://localhost:5000.

## Try the demo

Sign in with **demo@sweety.example** and **SweetyDemo42!** after seeding. Use this account only for synthetic data. The seed fills missing slots from the first day of the previous month through today. Running it again preserves existing readings. Register a separate account to try adding readings to an empty day.

## Tests

Use the local setup above with a separate sweety_test database. The backend suite initializes its schema and creates synthetic test users. The final browser check requires Google Chrome and the built client.

```sh
npm --prefix server test -- --runInBand
npm --prefix client test
npm --prefix client run build
npm --prefix server run smoke
```

Jest and Supertest cover authentication, ownership, validation, concurrent duplicates, pagination and calendar boundaries. React Testing Library covers the reading form and navigation. The Chrome check exercises registration, sign-in, reading changes and reports at a mobile viewport.

## API reference

The local API is available at `http://localhost:5000/api`. Send JSON request bodies. Registration and login return a user and a token. Include `Authorization: Bearer <token>` for every request except the health check, registration and login.

| Method | Path relative to /api | Input or result |
| --- | --- | --- |
| GET | /health | HTTP service status |
| POST | /auth/register | name, email and password |
| POST | /auth/login | email and password |
| GET | /auth/me | Current user |
| GET | /readings | Optional date, page and limit. Default limit 8, maximum 100 |
| POST | /readings | Create a reading using the JSON below |
| GET | /readings/:id | Retrieve one reading |
| PUT | /readings/:id | Replace date, slot and value |
| DELETE | /readings/:id | Delete a reading and return HTTP 204 |
| GET | /reports/daily?date=2026-10-15 | Daily statistics and readings |
| GET | /reports/mtd?date=2026-10-15 | Month-to-date statistics and readings |
| GET | /reports/monthly?date=2026-10-15 | Previous calendar month statistics and readings |

Example reading for POST or PUT

```json
{
  "date": "2026-10-15",
  "slot": "AFTER_LUNCH",
  "value": 128
}
```

Valid slots are `MORNING_FASTING`, `AFTER_BREAKFAST`, `AFTER_LUNCH` and `AFTER_DINNER`. Invalid fields return HTTP 422. A duplicate slot or full day returns HTTP 409. A reading outside the signed-in user's account returns HTTP 404.

## Notes

- The app uses UTC to determine today. Reading dates are stored as PostgreSQL dates. Each user can record one whole number from 40 through 600 mg/dL per slot per day. Four allowed slots and a unique database constraint enforce the daily limit even during concurrent requests.
- Averages weight every recorded value equally. Missing readings are excluded. Refreshing the page clears the in-memory session.
- With more time, I would support patient-specific time zones and expand keyboard navigation and accessibility testing.
