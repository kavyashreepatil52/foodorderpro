from rest_framework.permissions import BasePermission


def role_required(*roles):
    """Build a permission class allowing only authenticated users with one of `roles`."""

    class _HasRole(BasePermission):
        def has_permission(self, request, view):
            u = request.user
            return bool(u and u.is_authenticated and u.role in roles)

    _HasRole.__name__ = "HasRole_" + "_".join(roles)
    return _HasRole


IsAdminRole = role_required("admin")
IsStaffRole = role_required("kitchen", "admin")
