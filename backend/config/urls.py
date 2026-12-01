from django.conf import settings
from django.contrib import admin
from django.http import Http404, HttpResponse
from django.urls import include, path, re_path


def spa(request, path=""):
    """Return the React app for any non-API URL (client-side routing)."""
    index = settings.BASE_DIR / "frontend_dist" / "index.html"
    if not index.exists():
        raise Http404("Frontend build not found. Run `npm run build` in /frontend.")
    return HttpResponse(index.read_text(encoding="utf-8"))


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/menu/", include("menu.urls")),
    path("api/", include("orders.urls")),
    path("api/reports/", include("reports.urls")),
    re_path(r"^(?!api/|admin/|static/|assets/).*$", spa),
]
