from __future__ import annotations

import uuid

from django.contrib.auth import get_user_model

from apps.employees.models import Employee


def sync_employee_from_user(user) -> Employee:
    """
    Ensure Employee exists for authenticated user.
    For LDAP users: username/email/first_name/last_name are filled by django-auth-ldap.
    """
    User = get_user_model()
    if not isinstance(user, User) or not user.is_authenticated:
        raise ValueError("User must be authenticated")

    full_name = (f"{user.first_name} {user.last_name}").strip() or user.username
    employee, _created = Employee.objects.get_or_create(
        username=user.username,
        defaults={
            "full_name": full_name,
            "email": getattr(user, "email", "") or "",
        },
    )
    changed = False
    if employee.full_name != full_name:
        employee.full_name = full_name
        changed = True
    if getattr(user, "email", "") and employee.email != user.email:
        employee.email = user.email
        changed = True

    # Ensure personal UID exists for access cards (may be null for legacy rows).
    if employee.personal_uid is None:
        employee.personal_uid = uuid.uuid4()
        changed = True

    # Try to attach AD GUID if present on user (depends on LDAP mapping; optional)
    guid = getattr(user, "ad_guid", None) or getattr(user, "objectGUID", None)
    if guid and not employee.ad_guid:
        try:
            employee.ad_guid = uuid.UUID(str(guid))
            changed = True
        except Exception:
            pass

    if changed:
        employee.save(update_fields=["full_name", "email", "ad_guid", "personal_uid", "updated_at"])
    return employee

