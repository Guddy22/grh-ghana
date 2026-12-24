# Game Reserve Hub — Django API

## Local Windows setup
1. Install PostgreSQL and create a database/user (example):
   `CREATE USER gamehub_user WITH PASSWORD 'your-own-strong-password';`
   `CREATE DATABASE game_reserve_hub OWNER gamehub_user;`
2. In this `backend` directory: `py -m venv .venv`
3. Activate: ` .\.venv\Scripts\Activate.ps1`
4. Install: `python -m pip install -r requirements.txt`
5. Copy `.env.example` to `.env`, then set your database password and a random `DJANGO_SECRET_KEY`.
6. Run migrations: `python manage.py makemigrations accounts marketplace onboarding enquiries`
   then `python manage.py migrate`
7. Create your first admin: `python manage.py createsuperuser`
8. Start API: `python manage.py runserver 127.0.0.1:8000`

Django Admin: http://127.0.0.1:8000/django-admin/
API root paths: `/api/auth/`, `/api/products/`, `/api/onboarding/`, `/api/contact/`, `/api/orders/`.

## Paystack
Set `PAYSTACK_SECRET_KEY` only in backend `.env`. Configure Paystack webhook to
`https://YOUR-API-DOMAIN/api/payments/webhook/`. The browser calls initialize and verify endpoints;
the backend verifies amounts, currency and transaction status with Paystack before fulfilling orders.
Use Paystack test keys until you have completed live-mode verification.

## Production checklist
- Set `DJANGO_DEBUG=False`, generate a new secret, configure `DJANGO_ALLOWED_HOSTS`.
- Use managed PostgreSQL or a secured PostgreSQL server; never expose port 5432 publicly.
- Configure HTTPS, CORS origins, static/media storage, backups, firewall and monitoring.
- Use a production WSGI server (Gunicorn) behind Nginx or a platform service.
- Store secrets in the host's environment/secret manager, never in Git or Vite variables.
- For media uploads, configure durable object storage before horizontal scaling.

## Hosting after local development
1. Push the project to a private Git repository (exclude `.env`, local database dumps, `.venv`, and media).
2. Provision a production PostgreSQL database on the hosting provider.
3. Deploy the `backend` directory as a Python web service; install `requirements.txt`.
4. Set production environment variables using the host dashboard. Set `DJANGO_DEBUG=False`, a strong secret, allowed API host, database credentials, frontend CORS origin, and Paystack secret.
5. Run `python manage.py migrate` as a release/deploy command and `python manage.py collectstatic --noinput`.
6. Start with `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT`.
7. Build the frontend with `npm ci && npm run build`; set `VITE_API_URL=https://api.yourdomain.com/api` at build time and publish the `dist` directory.
8. Configure HTTPS and the Paystack webhook URL. Set up scheduled database backups and persistent/object storage for uploaded media.

Do not expose the PostgreSQL port to the public internet. For a VPS, place Gunicorn behind Nginx and configure TLS certificates, firewall rules, process supervision, log rotation and automated backups.
