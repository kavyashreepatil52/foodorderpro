# FoodOrderPro – Online Food Ordering System

A full-stack web application that helps restaurants manage orders, menus and customers. Customers order online, kitchen staff update order status in real time, and the manager views sales and inventory reports.

## Live Demo
**https://foodorderpro.onrender.com**

> Hosted on a free plan: if the site has been idle, the first load can take about 1 minute.

| Role | Username | Password |
|---|---|---|
| Customer | customer | Customer@12345 |
| Kitchen staff | kitchen | Kitchen@12345 |
| Admin | admin | Admin@12345 |
## Screenshots

### Login
![Login](screenshots/login.png)

### Menu
![Menu](screenshots/menu.png)

### Order Tracking
![Order tracking](screenshots/Screenshot%202026-12-01%20154339.png)

### Kitchen Board
![Kitchen board](screenshots/kitchen.png)

### Admin Reports
![Admin reports](screenshots/reports.png)

### PostgreSQL Database (pgAdmin)
![PostgreSQL database](database.png)

## Features
- Secure login with JWT authentication and role-based access (Customer, Kitchen, Admin)
- Menu browsing by category, cart and order placement
- Kitchen board with order workflow: Placed > Preparing > Ready > Delivered
- Automatic notifications for kitchen staff and customers, plus low-stock alerts for admins
- Stock control: stock reduces on order and is restored on cancellation
- Sales and inventory reports (revenue, top items, peak hours) with CSV export
- Admin menu management and user role management

## Tech Stack
| Layer | Technology |
|---|---|
| Frontend | React 18, Redux Toolkit, Material UI |
| Backend | Python, Django 4, Django REST Framework, JWT (SimpleJWT) |
| Database | PostgreSQL (pgAdmin for administration) |
| Deployment | Gunicorn on Render (Nginx + Docker Compose files included) |

## Architecture
User > React frontend > Django REST API > Business logic (services.py) > PostgreSQL

## Project Structure
```
FoodOrderPro/
├── backend/        Django project (config, accounts, menu, orders, reports)
├── frontend/       React app (Redux store, Material UI pages)
├── deploy/         Nginx config
├── docker-compose.yml
└── render.yaml     Render deployment blueprint
```

## Run Locally
```bash
# Backend
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_data
python manage.py runserver

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. Run the tests with `python manage.py test` inside `backend`.

## REST API Summary
| Endpoint | Method | Access |
|---|---|---|
| `/api/auth/register/`, `/login/`, `/refresh/`, `/me/` | POST / GET | public / authenticated |
| `/api/menu/items/`, `/api/menu/categories/` | GET public; POST, PUT, DELETE admin | |
| `/api/orders/` | GET, POST | authenticated (customers see own) |
| `/api/orders/{id}/status/` | POST | kitchen, admin |
| `/api/orders/{id}/cancel/` | POST | owner (while placed), staff |
| `/api/notifications/` | GET | authenticated |
| `/api/reports/sales/`, `/api/reports/inventory/` | GET | admin |

## Author
Kavyashree S Patil
