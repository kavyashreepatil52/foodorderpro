from rest_framework.routers import DefaultRouter

from .views import NotificationViewSet, OrderViewSet

router = DefaultRouter()
router.register("orders", OrderViewSet, basename="order")
router.register("notifications", NotificationViewSet, basename="notification")
urlpatterns = router.urls
