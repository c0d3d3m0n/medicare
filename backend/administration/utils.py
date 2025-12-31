from typing import Any, Optional

from django.contrib.auth import get_user_model

from .models import AuditLog

User = get_user_model()


def log_audit(
    *,
    action: str,
    performed_by: Optional[User] = None,
    target_model: Optional[str] = None,
    target_reference: Optional[str] = None,
    metadata: Optional[dict[str, Any]] = None,
) -> AuditLog:
    return AuditLog.objects.create(
        action=action,
        performed_by=performed_by,
        target_model=target_model or "",
        target_reference=target_reference or "",
        metadata=metadata or {},
    )

