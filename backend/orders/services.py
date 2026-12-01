"""Business logic: order workflow + automated notifications."""
from django.db import transaction
from django.db.models import F
from rest_framework.exceptions import ValidationError

from accounts.models import User
from menu.models import MenuItem

from .models import Notification, Order


def _staff():
    return User.objects.filter(role__in=["kitchen", "admin"], is_active=True)


def after_order_placed(order, low_stock_items):
    who = order.customer.get_full_name() or order.customer.username
    Notification.objects.bulk_create(
        [Notification(recipient=u, order=order, message=f"New order #{order.pk} from {who} (Rs {order.total})")
         for u in _staff()]
    )
    admins = User.objects.filter(role="admin", is_active=True)
    for item in low_stock_items:
        Notification.objects.bulk_create(
            [Notification(recipient=a, message=f"Low stock: {item.name} ({item.stock} left)") for a in admins]
        )


@transaction.atomic
def change_status(order, new_status):
    order = Order.objects.select_for_update().get(pk=order.pk)
    if new_status not in Order.TRANSITIONS.get(order.status, []):
        raise ValidationError({"status": f"Cannot move order from '{order.status}' to '{new_status}'."})
    if new_status == "cancelled":
        for line in order.items.all():
            if line.menu_item_id:
                MenuItem.objects.filter(pk=line.menu_item_id).update(stock=F("stock") + line.quantity)
    order.status = new_status
    order.save(update_fields=["status", "updated_at"])
    Notification.objects.create(
        recipient=order.customer, order=order,
        message=f"Your order #{order.pk} is now {order.get_status_display()}.",
    )
    return order
