# Sweety

A personal glucose log built with React, Express and PostgreSQL. Each account can record one whole-number reading per time slot per date in mg/dL. The four slots are morning fasting, after breakfast, after lunch and after dinner. The app uses UTC for the current date. Signing out or refreshing clears the in-memory session.

## Run the full stack with Docker Compose

Start Docker Desktop with Linux containers. From the repository root, create local secrets once if the root .env does not exist. Keep that file for subsequent starts. The database initializes its password on first startup.

```powershell
node -e "const key=()=>require('crypto').randomBytes(48).toString('hex');require('fs').writeFileSync('.env','DB_PASSWORD='+key()+'\nJWT_SECRET='+key()+'\n',{flag:'wx'})"
docker compose up -d --build --wait
docker compose ps
```

Open http://127.0.0.1:5000/register on first use. Set APP_PORT in the root .env to change the host port. Compose uses a private PostgreSQL service with its own persistent volume and initializes database/schema.sql on first use. Existing accounts from a host PostgreSQL installation stay in that installation. The server/.env file is only used when running Node directly.

Use `docker compose stop` to pause and `docker compose up -d --wait` to resume. Removing the volume deletes all Docker database records. Back up the database and secrets before changing machines.

## Run locally

Use Node.js 24, npm and PostgreSQL. Run these commands from the repository root. Skip database creation if the database exists.

```powershell
npm ci --prefix server
npm ci --prefix client
createdb -U postgres sweety
psql -U postgres -d sweety -v ON_ERROR_STOP=1 -f database/schema.sql
if (!(Test-Path server/.env)) { Copy-Item server/.env.example server/.env }
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Set the database credentials in server/.env and use the generated value for JWT_SECRET. Keep this file private. Leave VITE_API_URL unset for a single-server build.

```powershell
npm --prefix client run build
npm --prefix server start
```

Open http://localhost:5000/register or sign in at http://localhost:5000/login. For development, run npm --prefix server run dev and npm --prefix client run dev in separate terminals and open http://localhost:5173.

## Reports

Select a reference date for daily, month-to-date or previous calendar month reports. Custom ranges include both endpoints and allow up to 366 days. The overall average weights each reading equally. Daily averages omit dates without entries. Download CSV exports the individual readings in the selected interval. Print report opens the browser print dialog, including Save as PDF where available. Exported files contain personal data.

## Verification

Create a separate sweety_test database using the configured PostgreSQL role. The server tests initialize its tables and add synthetic accounts. Run the smoke test after the client build and server tests. It requires Google Chrome.

```powershell
createdb -U postgres sweety_test
npm --prefix server test -- --runInBand
npm --prefix client test
npm --prefix server run smoke
```

## Deployment

The Dockerfile builds the frontend and serves it alongside the API. Provision PostgreSQL separately, apply database/schema.sql, and supply runtime settings from server/.env.example through your host. Set DB_HOST to a database address reachable from the container, CLIENT_URL to the HTTPS origin and PORT to 5000. Use a fresh JWT_SECRET. Keep database access private and terminate HTTPS at the hosting proxy.

```powershell
docker build -t sweety .
docker run --rm --env-file server/.env -p 127.0.0.1:5000:5000 sweety
```

GET /api/health checks the HTTP process. Verify database connectivity separately by signing in. The application is a recording tool and does not provide medical advice.
