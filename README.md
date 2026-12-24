# Game Reserve Hub

Game Reserve Hub is a React + TypeScript + Vite frontend backed by Django REST Framework and PostgreSQL. The frontend is deployed to Vercel; the Django API and PostgreSQL database must be hosted separately.

## 1. Requirements on Windows

Install:
- Node.js 20 LTS or newer (includes npm)
- Python 3.11 or newer
- PostgreSQL 15 or newer and pgAdmin 4
- Git (recommended)

Open PowerShell in the `game-reserve-hub` project folder.

## 2. Create the local PostgreSQL database

Open pgAdmin 4, connect to your local PostgreSQL server, open Query Tool, and run (change the password):

```sql
CREATE USER gamehub_user WITH PASSWORD 'YOUR_STRONG_LOCAL_PASSWORD';
CREATE DATABASE game_reserve_hub OWNER gamehub_user;
```

If the user or database already exists, do not create it again. Use the existing credentials.

## 3. Start the Django backend

Open PowerShell:

```powershell
cd path\to\game-reserve-hub\backend
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```

If PowerShell blocks activation, run this once in that PowerShell window, then activate again:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

Edit `backend\.env` and set `DB_PASSWORD` to the password used when creating the PostgreSQL user. Keep `DJANGO_DEBUG=True` locally.

Run:

```powershell
python manage.py check
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver 127.0.0.1:8000
```

Keep this terminal open. API health check: http://127.0.0.1:8000/health/ . Django staff console: http://127.0.0.1:8000/django-admin/

## 4. Start the React frontend

Open a second PowerShell window in the project root (the folder containing `package.json`):

```powershell
Copy-Item .env.example .env
npm ci
npm run typecheck
npm run lint
npm run build
npm run dev
```

Open http://localhost:5173. Keep both backend and frontend terminals running.

If `Copy-Item` says the file already exists, edit the existing `.env` rather than copying again. The frontend `.env` should contain:

```dotenv
VITE_API_URL=http://127.0.0.1:8000/api
```

## 5. Give company staff dashboard access

The dashboard is at `http://localhost:5173/#/admin`. Access is checked in two places: the React interface and Django API permissions.

1. Sign in to Django Admin at `http://127.0.0.1:8000/django-admin/` using the superuser created above.
2. Open Users and select the staff member's account. If it does not exist, create a user first (or let them register through the website).
3. Set `is_active` to enabled and set `is_staff` to enabled. Alternatively set the application `role` to `admin`; `is_staff` is recommended because it also enables Django Admin access.
4. Save. The staff member signs out of the website and signs back in.
5. Open `http://localhost:5173/#/admin`.

Never make ordinary customer accounts staff. Superuser access should be limited to the smallest possible number of trusted administrators. A registered customer starts with the `customer` role and cannot grant themselves staff access.

The dashboard includes creator listing approvals, order/payment monitoring, contact submissions and onboarding reviews. Payment confirmation is enforced by the API: orders cannot be marked confirmed or delivered until payment is verified as successful.

## 6. Deploy the backend (Render example)

Vercel is for the frontend. Deploy Django as a separate Python web service and use managed PostgreSQL.

1. Push this project to a private GitHub repository. Ensure `.env`, local databases, `.venv`, `node_modules`, media uploads and secrets are not committed.
2. In Render, create a managed PostgreSQL database. Copy its **Internal Database URL** for the API service.
3. Create a new Web Service from the same repository. Set Root Directory to `backend`.
4. Build command: `pip install -r requirements.txt`
5. Start command: `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT`
6. Add these environment variables to the backend service:

```dotenv
DJANGO_SECRET_KEY=<new-long-random-secret>
DJANGO_DEBUG=False
DJANGO_ALLOWED_HOSTS=<your-api-service>.onrender.com
DATABASE_URL=<Render internal PostgreSQL URL>
CORS_ALLOWED_ORIGINS=https://<your-vercel-domain>.vercel.app
CSRF_TRUSTED_ORIGINS=https://<your-vercel-domain>.vercel.app
PAYSTACK_SECRET_KEY=<Paystack secret key, if payments are enabled>
PAYSTACK_CALLBACK_URL=https://<your-vercel-domain>.vercel.app/#/account?payment=return
```

For custom domains, include both the Vercel domain and custom frontend domain in CORS and CSRF variables, separated by commas. Set `DJANGO_ALLOWED_HOSTS` to the API host only (comma-separated if multiple). Do not add `https://` to `DJANGO_ALLOWED_HOSTS`.

Generate a Django secret locally with:

```powershell
py -c "import secrets; print(secrets.token_urlsafe(64))"
```

7. Before serving traffic, generate the initial app migrations locally (if the `migrations` folders are not already present), commit those migration files to Git, and deploy again. Then run migrations once using the Render Shell:

```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py check --deploy
python manage.py collectstatic --noinput
```

Create the production superuser securely in the host shell. Do not use your local database credentials in production. Verify `https://<your-api-service>.onrender.com/health/`.

For persistent user-uploaded files, configure durable object storage (S3-compatible storage or equivalent). The local filesystem of many application hosts is ephemeral; do not rely on it for permanent craft uploads. Configure automated PostgreSQL backups.

## 7. Deploy the frontend to Vercel

1. Import the GitHub repository into Vercel.
2. Set Root Directory to `game-reserve-hub` (the folder containing `package.json`).
3. Framework preset: Vite.
4. Build command: `npm run build`
5. Output directory: `dist`
6. Add the environment variable:

```dotenv
VITE_API_URL=https://<your-api-service>.onrender.com/api
```

7. Deploy. The included `vercel.json` sends frontend routes to `index.html`, so the app's hash-based routes work after refresh.
8. After deployment, copy the final Vercel domain into the backend `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS` values, then redeploy/restart the backend.

## 8. Paystack production setup

Use Paystack test keys and test transactions first. Store the secret key only in the Django backend environment. Never use a `VITE_` variable for a secret. Configure the Paystack webhook to:

`https://<your-api-service>.onrender.com/api/payments/webhook/`

Switch to live keys only after end-to-end testing and Paystack account approval. The callback URL is a frontend URL; webhook URL is a backend URL.

## 9. Pre-launch checks

- Test registration, login, logout and token expiry.
- Test the admin dashboard with a staff account.
- Test `/admin/` and all `/api/admin/...` endpoints with an ordinary customer token; they must return HTTP 403.
- Test creator approval and onboarding review.
- Test an order with Paystack test mode; verify that unpaid orders cannot be fulfilled.
- Confirm CORS allows only the real frontend domain(s).
- Confirm `DJANGO_DEBUG=False`, a unique `DJANGO_SECRET_KEY`, HTTPS and a production PostgreSQL URL.
- Confirm uploads use durable storage and database backups are enabled.
- Run `npm run typecheck`, `npm run lint`, `npm run build`, and `python manage.py check --deploy`.

## Troubleshooting

- **Frontend cannot reach API:** confirm `VITE_API_URL`, API health URL, CORS domain and that the backend service is running. Rebuild/redeploy Vercel after changing VITE variables.
- **401:** sign in again; the access token may have expired.
- **403 on admin:** enable `is_staff` or set `role=admin` on the user in Django Admin, then sign out/in.
- **DisallowedHost:** add the exact API hostname to `DJANGO_ALLOWED_HOSTS`.
- **CORS error:** add the exact scheme + domain (no trailing slash) to `CORS_ALLOWED_ORIGINS`.
- **Database connection error:** verify `DATABASE_URL` or the local DB name, username, password, host and port.
- **Static admin styles missing:** run `python manage.py collectstatic --noinput`; ensure WhiteNoise is installed.
- **Vercel 404 on refresh:** verify the project root and included `vercel.json` are correct.
