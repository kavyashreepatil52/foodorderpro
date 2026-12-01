from rest_framework import viewsets
from rest_framework.permissions import AllowAny

from accounts.permissions import IsAdminRole

from .models import Category, MenuItem
from .serializers import CategorySerializer, MenuItemSerializer


class _AdminWriteMixin:
    def get_permissions(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [AllowAny()]
        return [IsAdminRole()]


class CategoryViewSet(_AdminWriteMixin, viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer


class MenuItemViewSet(_AdminWriteMixin, viewsets.ModelViewSet):
    serializer_class = MenuItemSerializer

    def get_queryset(self):
        qs = MenuItem.objects.select_related("category")
        user = self.request.user
        # Customers / anonymous visitors only see items that are on the menu.
        if not (user.is_authenticated and user.role == "admin"):
            qs = qs.filter(is_available=True)
        category = self.request.query_params.get("category")
        if category:
            qs = qs.filter(category_id=category)
        return qs
