from __future__ import annotations

from typing import Any

from apps.audit.models import AuditEvent


def audit_event(request, *, entity_type: str, entity_id: str, action: str, payload: dict[str, Any] | None = None):
    user = getattr(request, "user", None)
    ip = request.META.get("REMOTE_ADDR")
    user_agent = request.META.get("HTTP_USER_AGENT", "")
    AuditEvent.objects.create(
        actor_user=user if getattr(user, "is_authenticated", False) else None,
        entity_type=entity_type,
        entity_id=entity_id,
        action=action,
        payload_json=payload or {},
        ip=ip,
        user_agent=user_agent,
    )

