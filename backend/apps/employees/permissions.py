from __future__ import annotations

from rest_framework.permissions import BasePermission, SAFE_METHODS

from apps.employees.models import Employee, PositionPermission


def get_employee_for_user(user) -> Employee | None:
    if not user or not user.is_authenticated:
        return None
    return Employee.objects.filter(username=user.username).first()


def has_position_permission(user, permission_name: str) -> bool:
    if not user or not user.is_authenticated:
        return False
    if user.is_superuser:
        return True
    emp = get_employee_for_user(user)
    if not emp or not emp.position:
        return False
    perm = PositionPermission.objects.filter(position_name=emp.position).first()
    if not perm:
        return False
    return bool(getattr(perm, permission_name, False))


class EmployeeWritePermission(BasePermission):
    """
    Read allowed for authenticated users.
    Write/delete by position permissions.
    """

    message = "Недостаточно прав доступа"

    def has_permission(self, request, view) -> bool:
        if not request.user or not request.user.is_authenticated:
            return False
        if request.method in SAFE_METHODS:
            return True

        action = getattr(view, "action", None)
        if action == "destroy" or request.method == "DELETE":
            return has_position_permission(request.user, "can_delete_entities")
        if request.method == "POST":
            return has_position_permission(request.user, "can_add_employees")
        return has_position_permission(request.user, "can_edit_employee_info")


class PositionCapabilityPermission(BasePermission):
    """
    Generic permission checker based on capability fields in PositionPermission.
    Configure on view:
      - read_capability
      - method_capabilities = {"POST": "...", "PUT": "...", "PATCH": "...", "DELETE": "..."}
      - action_capabilities = {"custom_action": "..."}
    """

    message = "Недостаточно прав доступа"

    def has_permission(self, request, view) -> bool:
        if not request.user or not request.user.is_authenticated:
            return False

        action = getattr(view, "action", None)
        action_caps = getattr(view, "action_capabilities", {}) or {}
        if action in action_caps:
            return has_position_permission(request.user, action_caps[action])

        if request.method in SAFE_METHODS:
            read_capability = getattr(view, "read_capability", None)
            if not read_capability:
                return True
            return has_position_permission(request.user, read_capability)

        method_caps = getattr(view, "method_capabilities", {}) or {}
        cap = method_caps.get(request.method)
        if not cap:
            return False
        return has_position_permission(request.user, cap)

