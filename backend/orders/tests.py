from rest_framework.test import APITestCase

from accounts.models import User
from menu.models import Category, MenuItem
from orders.models import Notification


class FoodOrderFlowTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser("boss", "b@x.com", "Admin@12345")
        self.kitchen = User.objects.create_user("chef", "c@x.com", "Chef@12345", role="kitchen")
        self.cust = User.objects.create_user("cust", "u@x.com", "Cust@12345")
        cat = Category.objects.create(name="Mains")
        self.item = MenuItem.objects.create(category=cat, name="Biryani", price=200, stock=10, low_stock_threshold=2)

    def login(self, user):
        self.client.force_authenticate(user)

    def test_register_forces_customer_role_and_login_returns_jwt(self):
        r = self.client.post("/api/auth/register/", {"username": "new", "password": "Str0ngPass!9", "role": "admin"})
        self.assertEqual(r.status_code, 201)
        self.assertEqual(r.data["role"], "customer")
        r = self.client.post("/api/auth/login/", {"username": "new", "password": "Str0ngPass!9"})
        self.assertIn("access", r.data)

    def test_place_order_reduces_stock_and_notifies_kitchen(self):
        self.login(self.cust)
        r = self.client.post("/api/orders/", {"items": [{"menu_item": self.item.pk, "quantity": 3}]}, format="json")
        self.assertEqual(r.status_code, 201)
        self.assertEqual(float(r.data["total"]), 600.0)
        self.item.refresh_from_db()
        self.assertEqual(self.item.stock, 7)
        self.assertTrue(Notification.objects.filter(recipient=self.kitchen).exists())

    def test_cannot_order_more_than_stock(self):
        self.login(self.cust)
        r = self.client.post("/api/orders/", {"items": [{"menu_item": self.item.pk, "quantity": 11}]}, format="json")
        self.assertEqual(r.status_code, 400)

    def test_status_workflow_and_permissions(self):
        self.login(self.cust)
        oid = self.client.post("/api/orders/", {"items": [{"menu_item": self.item.pk, "quantity": 1}]}, format="json").data["id"]
        # customer cannot change status
        self.assertEqual(self.client.post(f"/api/orders/{oid}/status/", {"status": "preparing"}).status_code, 403)
        self.login(self.kitchen)
        # cannot skip steps
        self.assertEqual(self.client.post(f"/api/orders/{oid}/status/", {"status": "ready"}).status_code, 400)
        self.assertEqual(self.client.post(f"/api/orders/{oid}/status/", {"status": "preparing"}).status_code, 200)
        self.assertTrue(Notification.objects.filter(recipient=self.cust, order_id=oid).exists())

    def test_cancel_restores_stock(self):
        self.login(self.cust)
        oid = self.client.post("/api/orders/", {"items": [{"menu_item": self.item.pk, "quantity": 4}]}, format="json").data["id"]
        self.assertEqual(self.client.post(f"/api/orders/{oid}/cancel/").status_code, 200)
        self.item.refresh_from_db()
        self.assertEqual(self.item.stock, 10)

    def test_customer_only_sees_own_orders(self):
        other = User.objects.create_user("other", "o@x.com", "Other@12345")
        self.login(other)
        self.client.post("/api/orders/", {"items": [{"menu_item": self.item.pk, "quantity": 1}]}, format="json")
        self.login(self.cust)
        self.assertEqual(len(self.client.get("/api/orders/").data), 0)

    def test_reports_admin_only(self):
        self.login(self.cust)
        self.assertEqual(self.client.get("/api/reports/sales/").status_code, 403)
        self.login(self.admin)
        self.assertEqual(self.client.get("/api/reports/sales/").status_code, 200)
        self.assertEqual(self.client.get("/api/reports/inventory/").status_code, 200)
        self.assertEqual(self.client.get("/api/reports/sales/?export=csv").status_code, 200)

    def test_menu_write_admin_only(self):
        self.login(self.kitchen)
        r = self.client.post("/api/menu/items/", {"category": 1, "name": "X", "price": 10, "stock": 1})
        self.assertEqual(r.status_code, 403)
