# Sweety – Blood Glucose Tracker

Sweety is a React app with a Node.js and Express API backed by PostgreSQL. Register or sign in to manage your own readings. The API uses bcrypt for passwords and a signed JWT for authenticated requests.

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

- **Dashboard** shows the selected day's readings and statistics.
- **Glucose readings** supports adding, editing, deleting and filtering by date. The paginated endpoint accepts `GET /api/readings?page=1&limit=20`. The default page size is 8 and the maximum is 100.
- **Reports** shows daily, month-to-date and previous calendar month results. For 15 October, these cover 15 October, 1–15 October and 1–30 September respectively. Each report shows the count, highest, lowest and average to one decimal place. Monthly charts show each time slot separately.

## Tests

Use the local setup above with a separate sweety_test database. The backend suite initializes its schema and creates synthetic test users. The final browser check requires Google Chrome and the built client.

```sh
npm --prefix server test -- --runInBand
npm --prefix client test
npm --prefix client run build
npm --prefix server run smoke
```

Jest and Supertest cover authentication, ownership, validation, concurrent duplicates, pagination and calendar boundaries. React Testing Library covers the reading form and navigation. The Chrome check exercises registration, sign-in, reading changes and reports at a mobile viewport.

## Screenshots

[Daily dashboard](screenshots/daily.png) · [Reading validation](screenshots/validation.png) · [Reading history](screenshots/readings.png) · [Monthly report](screenshots/monthly.png)

![Monthly report showing four time slots with synthetic data](screenshots/monthly.png)

## Notes

- The app uses UTC to determine today. Reading dates are stored as PostgreSQL dates. Each user can record one whole number from 40 through 600 mg/dL per slot per day. Four allowed slots and a unique database constraint enforce the daily limit even during concurrent requests.
- Averages weight every recorded value equally. Missing readings are excluded. Refreshing the page clears the in-memory session.
- With more time, I would support patient-specific time zones and expand keyboard navigation and accessibility testing.
