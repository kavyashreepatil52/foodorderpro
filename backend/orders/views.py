from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.permissions import IsStaffRole

from . import services
from .models import Notification, Order
from .serializers import NotificationSerializer, OrderCreateSerializer, OrderSerializer


class OrderViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, mixins.CreateModelMixin, viewsets.GenericViewSet):
    serializer_class = OrderSerializer

    def get_queryset(self):
        qs = Order.objects.select_related("customer").prefetch_related("items")
        if self.request.user.role == "customer":
            qs = qs.filter(customer=self.request.user)
        statuses = self.request.query_params.get("status")
        if statuses:
            qs = qs.filter(status__in=statuses.split(","))
        return qs[:300] if self.action == "list" else qs

    def create(self, request, *args, **kwargs):
        ser = OrderCreateSerializer(data=request.data, context={"request": request})
        ser.is_valid(raise_exception=True)
        order = ser.save()
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"], url_path="status", permission_classes=[IsStaffRole])
    def set_status(self, request, pk=None):
        order = services.change_status(self.get_object(), request.data.get("status"))
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        order = self.get_object()  # customers only reach their own orders
        if request.user.role == "customer" and order.status != "placed":
            return Response({"detail": "Only orders that are still 'placed' can be cancelled."},
                            status=status.HTTP_400_BAD_REQUEST)
        return Response(OrderSerializer(services.change_status(order, "cancelled")).data)


class NotificationViewSet(mixins.ListModelMixin, viewsets.GenericViewSet):
    serializer_class = NotificationSerializer

    def get_queryset(self):
        return Notification.objects.filter(recipient=self.request.user)[:50]

    @action(detail=False, methods=["post"], url_path="read-all")
    def read_all(self, request):
        Notification.objects.filter(recipient=request.user, is_read=False).update(is_read=True)
        return Response({"ok": True})
