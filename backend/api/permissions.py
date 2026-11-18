from rest_framework import permissions


class IsAdminRole(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user and request.user.is_authenticated and request.user.role == 'ADMIN'
        )


class IsAdminOrAnalyst(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role in ('ADMIN', 'ANALYST')
        )


class RBACDatasetPermission(permissions.BasePermission):
    """
    Role-Based Access Control (RBAC):
    - ADMIN: Full read/write/delete/disseminate across all classifications.
    - ANALYST: Read/create/update/filter & disseminate up to CONFIDENTIAL.
    - RECIPIENT: Read-only access to DISSEMINATED records (PUBLIC & INTERNAL).
    """

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        if request.method in permissions.SAFE_METHODS:
            return True
        if request.method == 'DELETE':
            return request.user.role == 'ADMIN'
        return request.user.role in ('ADMIN', 'ANALYST')
