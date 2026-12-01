# FoodOrderPro – Online Food Ordering System

Web-based food ordering platform for restaurants (orders, menu, customers, kitchen workflow, reports).

## Tech stack (exactly as per the brief)
| Layer | Technology |
|---|---|
| Frontend | React 18, Redux (Redux Toolkit), Material UI |
| Backend | Python 3.10, Django 4, Django REST Framework, JWT (SimpleJWT) |
| Database | PostgreSQL 14 (indexed), pgAdmin for administration |
| Deployment | Gunicorn + Nginx (Docker Compose provided) |

## Objectives → where they are implemented
| Objective in the brief | Implementation |
|---|---|
| Secure authentication + role-based access | JWT login/refresh, roles `customer`, `kitchen`, `admin` (`backend/accounts`), route guards in React |
| Real-time order placement & kitchen status updates | `backend/orders` workflow `placed → preparing → ready → delivered`; Kitchen Board and My Orders auto-refresh every 5–6 s |
| Customizable sales & inventory reports | `backend/reports` – date-range sales report (revenue, orders, avg order value, daily trend, top items, peak hours), CSV export, inventory/low-stock report |
| Workflow notifications for staff & customers | `orders/services.py` – kitchen/admin notified on new order; customer notified on every status change; admin notified on low stock; bell icon in navbar |
| Scalable React + Django architecture | Layered: React → REST API → business logic (`services.py`) → PostgreSQL; stateless JWT |

## Project structure
```
FoodOrderPro/
├── backend/            Django project (config, accounts, menu, orders, reports)
├── frontend/           React app (Vite, Redux store, MUI pages)
├── deploy/nginx.conf   Nginx reverse-proxy config
└── docker-compose.yml  PostgreSQL + pgAdmin + Django/Gunicorn + Nginx
```

## Run option A – Docker (easiest, full stack)
```bash
docker compose up --build
```
- App: http://localhost:8080  · Django admin: http://localhost:8080/admin/
- pgAdmin: http://localhost:5050 (admin@example.com / admin123; add server host `db`, user `foodorder`, password `foodorder123`)

## Run option B – manual (development)
**1. PostgreSQL 14**
```sql
CREATE USER foodorder WITH PASSWORD 'foodorder123';
CREATE DATABASE foodorderpro OWNER foodorder;
```
**2. Backend**
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows   (Linux/Mac: source venv/bin/activate)
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_data     # demo users + sample menu
python manage.py runserver     # http://localhost:8000
```
(No PostgreSQL yet? Quick demo: set `USE_SQLITE=1` before running the commands.)

**3. Frontend** (new terminal)
```bash
cd frontend
npm install
npm run dev                    # http://localhost:5173
```
**Tests:** `cd backend && python manage.py test`

## Demo logins (created by `seed_data`)
| Role | Username | Password |
|---|---|---|
| Admin | admin | Admin@12345 |
| Kitchen | kitchen | Kitchen@12345 |
| Customer | customer | Customer@12345 |

## Quick demo flow
1. Login as **customer** → add dishes → cart → Place Order → watch the tracker in *My Orders*.
2. Login as **kitchen** → new order appears on the Kitchen Board → Start preparing → Mark ready → Mark delivered.
3. Back as customer → status and notifications updated.
4. Login as **admin** → Reports (revenue, top items, peak hours, inventory, CSV export), Menu Admin, Users.

## REST API summary
| Endpoint | Method | Access |
|---|---|---|
| `/api/auth/register/` `/login/` `/refresh/` `/me/` | POST/GET | public / authed |
| `/api/auth/users/` | GET, PATCH | admin |
| `/api/menu/items/`, `/api/menu/categories/` | GET public; POST/PUT/DELETE admin | |
| `/api/orders/` | GET, POST | authed (customers see own) |
| `/api/orders/{id}/status/` | POST `{status}` | kitchen, admin |
| `/api/orders/{id}/cancel/` | POST | owner (while `placed`), staff |
| `/api/notifications/`, `/api/notifications/read-all/` | GET / POST | authed |
| `/api/reports/sales/?start=&end=&export=csv` | GET | admin |
| `/api/reports/inventory/` | GET | admin |

## Production notes
Set `DJANGO_DEBUG=0`, a strong `DJANGO_SECRET_KEY`, real `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, and change the DB password. Use HTTPS in front of Nginx.
