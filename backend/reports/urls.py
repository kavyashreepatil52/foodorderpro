from django.urls import path

from .views import InventoryReportView, SalesReportView

urlpatterns = [
    path("sales/", SalesReportView.as_view()),
    path("inventory/", InventoryReportView.as_view()),
]
