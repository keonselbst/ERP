from __future__ import annotations

import hashlib

from django.conf import settings
from django.db import models

from apps.docs.models import ApprovalStatus
from apps.org.models import Department


class Model3DFolder(models.Model):
    name = models.CharField(max_length=255)
    parent = models.ForeignKey("self", null=True, blank=True, on_delete=models.CASCADE, related_name="children")
    department = models.ForeignKey(Department, null=True, blank=True, on_delete=models.PROTECT)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [models.Index(fields=["parent", "name"])]
        unique_together = [("parent", "name")]

    def __str__(self) -> str:
        return self.name


class Model3D(models.Model):
    name = models.CharField(max_length=255)
    department = models.ForeignKey(Department, null=True, blank=True, on_delete=models.PROTECT)
    folder = models.ForeignKey(Model3DFolder, null=True, blank=True, on_delete=models.SET_NULL, related_name="models")
    owner_user = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="owned_models3d"
    )
    status = models.CharField(max_length=32, choices=ApprovalStatus.choices, default=ApprovalStatus.DRAFT)
    # only updated when a new file version is uploaded (v2+), so UI can show "edited" explicitly.
    file_updated_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)


class Model3DVersion(models.Model):
    model3d = models.ForeignKey(Model3D, on_delete=models.CASCADE, related_name="versions")
    version = models.PositiveIntegerField()
    file_name = models.CharField(max_length=512)
    mime_type = models.CharField(max_length=255, blank=True, default="")
    size = models.BigIntegerField()
    checksum = models.CharField(max_length=64, db_index=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="model3d_versions"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    content = models.BinaryField()

    class Meta:
        unique_together = [("model3d", "version")]
        indexes = [models.Index(fields=["model3d", "created_at"])]

    @staticmethod
    def sha256(data: bytes) -> str:
        return hashlib.sha256(data).hexdigest()

