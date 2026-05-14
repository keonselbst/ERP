from __future__ import annotations

from django.conf import settings
from django.db import models


class AuditEvent(models.Model):
    actor_user = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="audit_events"
    )
    entity_type = models.CharField(max_length=128)
    entity_id = models.CharField(max_length=128)
    action = models.CharField(max_length=64)
    payload_json = models.JSONField(default=dict, blank=True)
    ip = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(fields=["entity_type", "entity_id", "created_at"]),
            models.Index(fields=["actor_user", "created_at"]),
        ]

