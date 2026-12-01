from django.core.management.base import BaseCommand

from accounts.models import User
from menu.models import Category, MenuItem

MENU = {
    "Starters": [("Paneer Tikka", "Smoky grilled cottage cheese", 220, 30), ("Veg Spring Rolls", "Crispy rolls with sweet chilli", 150, 40)],
    "Main Course": [("Butter Chicken", "Creamy tomato gravy", 320, 25), ("Veg Biryani", "Fragrant basmati rice", 240, 30), ("Masala Dosa", "Crisp dosa with potato masala", 120, 50)],
    "Desserts": [("Gulab Jamun", "Two warm milk dumplings", 80, 40), ("Ice Cream Sundae", "Vanilla with chocolate sauce", 140, 20)],
    "Beverages": [("Masala Chai", "Spiced Indian tea", 40, 80), ("Fresh Lime Soda", "Sweet or salted", 60, 60)],
}


class Command(BaseCommand):
    help = "Create demo users and a sample menu."

    def handle(self, *args, **opts):
        demo = [("admin", "admin", "Admin@12345", True), ("kitchen", "kitchen", "Kitchen@12345", False),
                ("customer", "customer", "Customer@12345", False)]
        for username, role, pwd, is_super in demo:
            if not User.objects.filter(username=username).exists():
                if is_super:
                    User.objects.create_superuser(username, f"{username}@example.com", pwd)
                else:
                    User.objects.create_user(username, f"{username}@example.com", pwd, role=role)
        for cat, items in MENU.items():
            c, _ = Category.objects.get_or_create(name=cat)
            for name, desc, price, stock in items:
                MenuItem.objects.get_or_create(category=c, name=name, defaults=dict(description=desc, price=price, stock=stock))
        self.stdout.write(self.style.SUCCESS("Seed complete. Logins: admin/Admin@12345, kitchen/Kitchen@12345, customer/Customer@12345"))
