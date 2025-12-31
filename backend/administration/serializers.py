from django.contrib.auth import get_user_model
from rest_framework import serializers

from accounts.serializers import UserSerializer
from .models import AuditLog

User = get_user_model()


class AuditLogSerializer(serializers.ModelSerializer):
    performed_by_detail = UserSerializer(source="performed_by", read_only=True)

    class Meta:
        model = AuditLog
        fields = [
            "id",
            "action",
            "performed_by",
            "performed_by_detail",
            "target_model",
            "target_reference",
            "metadata",
            "created_at",
        ]
        read_only_fields = ["id", "performed_by_detail", "created_at"]

