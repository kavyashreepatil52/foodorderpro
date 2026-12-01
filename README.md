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

### Kitchen Board
![Kitchen board](screenshots/kitchen.png)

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
## Features

* Secure login and registration with JWT authentication
* Role-based access (Customer, Kitchen Staff, Admin)
* Menu browsing by category
* Shopping cart and order placement
* Order tracking (Placed, Preparing, Ready, Delivered)
* Cancel order option for customers
* Kitchen board to update order status
* Automatic notifications for staff and customers
* Stock control with low-stock alerts
* Admin menu management and user role management
* Sales and inventory reports with CSV export

## Technologies Used

* React 18
* Redux Toolkit
* Material UI
* Python
* Django 4
* Django REST Framework
* JWT (SimpleJWT)
* PostgreSQL
* Gunicorn
* Render (hosting)

## Project Structure

* backend/ — Django REST API (accounts, menu, orders, reports)
* frontend/ — React application (Redux store and Material UI pages)
* deploy/ — Nginx configuration
* docker-compose.yml — Docker setup for PostgreSQL, pgAdmin, Django and Nginx
* render.yaml — Render deployment file
* screenshots/ — Project screenshots

## How It Works

User → React frontend → Django REST API → Business logic → PostgreSQL database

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

Open http://localhost:5173

## Important Note

This project is built for learning and assessment. The demo logins above are public. Live order updates refresh every few seconds, and notifications appear inside the website only (no email or SMS). Payment is not included. The hosted database is on a free plan and may be reset after 30 days.

## Developed By

Kavyashree Patil
