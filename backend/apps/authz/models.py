from __future__ import annotations

from django.conf import settings
from django.db import models


class Role(models.TextChoices):
    ADMIN = "Admin", "Admin"
    HR = "HR", "HR"
    FINANCE = "Finance", "Finance"
    WAREHOUSE = "Warehouse", "Warehouse"
    ENGINEER = "Engineer", "Engineer"
    APPROVER = "Approver", "Approver"
    VIEWER = "Viewer", "Viewer"


class LdapGroupRoleMapping(models.Model):
    ldap_group_dn = models.CharField(max_length=512, unique=True)
    role = models.CharField(max_length=32, choices=Role.choices)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return f"{self.ldap_group_dn} -> {self.role}"


class UserRole(models.Model):
    """
    Manual roles for local accounts (or as an override in addition to LDAP).
    """

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="manual_roles")
    role = models.CharField(max_length=32, choices=Role.choices)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = [("user", "role")]

    def __str__(self) -> str:
        return f"{self.user_id} -> {self.role}"

