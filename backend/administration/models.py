from django.conf import settings
from django.db import models

from accounts.models import TimeStampedModel


class AuditLog(TimeStampedModel):
    action = models.CharField(max_length=100)
    performed_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    target_model = models.CharField(max_length=255, blank=True)
    target_reference = models.CharField(max_length=255, blank=True)
    metadata = models.JSONField(default=dict, blank=True)

    class Meta:
        ordering = ("-created_at",)

    def __str__(self):
        return f"{self.action} by {self.performed_by} on {self.created_at:%Y-%m-%d %H:%M}"
