import csv
from datetime import timedelta

from django.db.models import Avg, Count, DecimalField, ExpressionWrapper, F, Sum
from django.db.models.functions import ExtractHour, TruncDate
from django.http import HttpResponse
from django.utils import timezone
from django.utils.dateparse import parse_date
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminRole
from menu.models import MenuItem
from orders.models import Order, OrderItem


class SalesReportView(APIView):
    """GET /api/reports/sales/?start=YYYY-MM-DD&end=YYYY-MM-DD[&export=csv]"""

    permission_classes = [IsAdminRole]

    def get(self, request):
        end = parse_date(request.query_params.get("end", "")) or timezone.localdate()
        start = parse_date(request.query_params.get("start", "")) or end - timedelta(days=29)

        in_range = Order.objects.filter(created_at__date__range=(start, end))
        valid = in_range.exclude(status="cancelled")

        totals = valid.aggregate(revenue=Sum("total"), orders=Count("id"), avg=Avg("total"))
        daily = list(
            valid.annotate(day=TruncDate("created_at")).values("day")
            .annotate(revenue=Sum("total"), orders=Count("id")).order_by("day")
        )

        if request.query_params.get("export") == "csv":
            resp = HttpResponse(content_type="text/csv")
            resp["Content-Disposition"] = f'attachment; filename="sales_{start}_{end}.csv"'
            w = csv.writer(resp)
            w.writerow(["date", "orders", "revenue"])
            for d in daily:
                w.writerow([d["day"], d["orders"], d["revenue"]])
            return resp

        line_total = ExpressionWrapper(F("price") * F("quantity"), output_field=DecimalField(max_digits=12, decimal_places=2))
        top_items = list(
            OrderItem.objects.filter(order__in=valid).values("name")
            .annotate(sold=Sum("quantity"), revenue=Sum(line_total)).order_by("-sold")[:5]
        )
        top_items = [{"name": t["name"], "quantity": t["sold"], "revenue": t["revenue"]} for t in top_items]
        peak_hours = list(
            valid.annotate(hour=ExtractHour("created_at")).values("hour")
            .annotate(orders=Count("id")).order_by("hour")
        )
        by_status = {r["status"]: r["n"] for r in in_range.values("status").annotate(n=Count("id"))}

        return Response({
            "start": start, "end": end,
            "total_revenue": totals["revenue"] or 0,
            "total_orders": totals["orders"] or 0,
            "average_order_value": round(totals["avg"] or 0, 2),
            "daily": daily, "top_items": top_items, "peak_hours": peak_hours, "by_status": by_status,
        })


class InventoryReportView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        items = MenuItem.objects.select_related("category").order_by("stock")
        rows = [{
            "id": i.id, "name": i.name, "category": i.category.name, "stock": i.stock,
            "threshold": i.low_stock_threshold, "is_available": i.is_available,
            "status": "out" if i.stock == 0 else ("low" if i.stock <= i.low_stock_threshold else "ok"),
        } for i in items]
        return Response({
            "total_items": len(rows),
            "out_of_stock": sum(r["status"] == "out" for r in rows),
            "low_stock": sum(r["status"] == "low" for r in rows),
            "items": rows,
        })
