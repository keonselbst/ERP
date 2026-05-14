from __future__ import annotations

import hashlib
from django.conf import settings
from django.db import models

from apps.org.models import Department


class ApprovalStatus(models.TextChoices):
    DRAFT = "draft", "Черновик"
    IN_REVIEW = "in_review", "На согласовании"
    APPROVED = "approved", "Утвержден"


class Document(models.Model):
    title = models.CharField(max_length=255)
    doc_type = models.CharField(max_length=128, blank=True, default="")
    department = models.ForeignKey(Department, null=True, blank=True, on_delete=models.PROTECT)
    owner_user = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="owned_documents"
    )
    status = models.CharField(max_length=32, choices=ApprovalStatus.choices, default=ApprovalStatus.DRAFT)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return self.title


class DocumentVersion(models.Model):
    document = models.ForeignKey(Document, on_delete=models.CASCADE, related_name="versions")
    version = models.PositiveIntegerField()
    file_name = models.CharField(max_length=512)
    mime_type = models.CharField(max_length=255, blank=True, default="")
    size = models.BigIntegerField()
    checksum = models.CharField(max_length=64, db_index=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="document_versions"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    # storage: keep bytes in postgres for now
    content = models.BinaryField()

    class Meta:
        unique_together = [("document", "version")]
        indexes = [models.Index(fields=["document", "created_at"])]

    @staticmethod
    def sha256(data: bytes) -> str:
        return hashlib.sha256(data).hexdigest()

