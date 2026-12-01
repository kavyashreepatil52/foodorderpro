from decimal import Decimal

from django.db import transaction
from rest_framework import serializers

from menu.models import MenuItem

from . import services
from .models import Notification, Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = ["id", "menu_item", "name", "price", "quantity", "subtotal"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    customer_name = serializers.SerializerMethodField()
    status_display = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Order
        fields = ["id", "customer", "customer_name", "status", "status_display", "total", "notes",
                  "items", "created_at", "updated_at"]

    def get_customer_name(self, obj):
        return obj.customer.get_full_name() or obj.customer.username


class OrderLineInput(serializers.Serializer):
    menu_item = serializers.PrimaryKeyRelatedField(queryset=MenuItem.objects.all())
    quantity = serializers.IntegerField(min_value=1, max_value=50)


class OrderCreateSerializer(serializers.Serializer):
    items = OrderLineInput(many=True, allow_empty=False)
    notes = serializers.CharField(max_length=300, allow_blank=True, required=False, default="")

    def create(self, validated):
        user = self.context["request"].user
        wanted = {}
        for row in validated["items"]:
            pk = row["menu_item"].pk
            wanted[pk] = wanted.get(pk, 0) + row["quantity"]

        with transaction.atomic():
            menu = {m.pk: m for m in MenuItem.objects.select_for_update().filter(pk__in=wanted)}
            errors = []
            for pk, qty in wanted.items():
                m = menu[pk]
                if not m.is_available:
                    errors.append(f"{m.name} is not available.")
                elif m.stock < qty:
                    errors.append(f"Only {m.stock} left of {m.name}.")
            if errors:
                raise serializers.ValidationError({"items": errors})

            order = Order.objects.create(customer=user, notes=validated.get("notes", ""))
            total, low = Decimal("0"), []
            for pk, qty in wanted.items():
                m = menu[pk]
                OrderItem.objects.create(order=order, menu_item=m, name=m.name, price=m.price, quantity=qty)
                m.stock -= qty
                m.save(update_fields=["stock"])
                total += m.price * qty
                if m.stock <= m.low_stock_threshold:
                    low.append(m)
            order.total = total
            order.save(update_fields=["total"])
            services.after_order_placed(order, low)
        return order


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ["id", "order", "message", "is_read", "created_at"]
