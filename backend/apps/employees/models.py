from __future__ import annotations

import uuid

from django.db import models

from apps.org.models import Department


class EmployeeStatus(models.TextChoices):
    ACTIVE = "active", "Активен"
    ON_VACATION = "on_vacation", "В отпуске"
    ON_SICK_LEAVE = "on_sick_leave", "Больничный"
    TERMINATED = "terminated", "Уволен"


class Employee(models.Model):
    ad_guid = models.UUIDField(null=True, blank=True, unique=True, default=None)
    username = models.CharField(max_length=150, unique=True)
    full_name = models.CharField(max_length=255)
    # Internal UID for access cards / offline identification.
    personal_uid = models.UUIDField(null=True, blank=True, unique=True, default=None)
    email = models.EmailField(blank=True, default="")
    phone = models.CharField(max_length=64, blank=True, default="")

    department = models.ForeignKey(Department, null=True, blank=True, on_delete=models.PROTECT)
    position = models.CharField(max_length=255, blank=True, default="")
    status = models.CharField(max_length=32, choices=EmployeeStatus.choices, default=EmployeeStatus.ACTIVE)

    hired_at = models.DateField(null=True, blank=True)
    fired_at = models.DateField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        # allow string UUID from LDAP mapping; normalize to UUID if set
        if isinstance(self.ad_guid, str) and self.ad_guid:
            self.ad_guid = uuid.UUID(self.ad_guid)
        if isinstance(self.personal_uid, str) and self.personal_uid:
            self.personal_uid = uuid.UUID(self.personal_uid)
        if self.personal_uid is None:
            self.personal_uid = uuid.uuid4()
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.full_name} ({self.username})"


class PositionPermission(models.Model):
    """
    System permissions bound to a position name.
    """

    position_name = models.CharField(max_length=255, unique=True)
    can_edit_employee_info = models.BooleanField(default=False)
    can_add_employees = models.BooleanField(default=False)
    can_delete_entities = models.BooleanField(default=False)

    can_view_departments = models.BooleanField(default=True)
    can_manage_departments = models.BooleanField(default=False)

    can_view_documents = models.BooleanField(default=True)
    can_manage_documents = models.BooleanField(default=False)
    can_set_document_status = models.BooleanField(default=False)
    can_upload_document_versions = models.BooleanField(default=False)
    can_download_document_versions = models.BooleanField(default=True)

    can_view_models3d = models.BooleanField(default=True)
    can_manage_models3d = models.BooleanField(default=False)
    can_set_model3d_status = models.BooleanField(default=False)
    can_upload_model3d_versions = models.BooleanField(default=False)
    can_download_model3d_versions = models.BooleanField(default=True)

    can_view_finance = models.BooleanField(default=False)
    can_manage_finance = models.BooleanField(default=False)

    can_view_costs = models.BooleanField(default=False)
    can_manage_costs = models.BooleanField(default=False)

    can_view_materials = models.BooleanField(default=False)
    can_manage_materials = models.BooleanField(default=False)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return self.position_name

