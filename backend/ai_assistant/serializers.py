from rest_framework import serializers

from accounts.models import User
from records.models import MedicalReport

from .models import AIInsight


class AIInsightSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source="patient.get_full_name", read_only=True)
    created_by_name = serializers.CharField(source="created_by.get_full_name", read_only=True)

    class Meta:
        model = AIInsight
        fields = [
            "id",
            "patient",
            "patient_name",
            "report",
            "appointment",
            "prompt",
            "response",
            "summary",
            "recommendations",
            "created_by",
            "created_by_name",
            "status",
            "error_message",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "response",
            "summary",
            "recommendations",
            "created_by",
            "created_by_name",
            "status",
            "error_message",
            "created_at",
            "updated_at",
        ]


class AIAnalysisRequestSerializer(serializers.Serializer):
    report = serializers.PrimaryKeyRelatedField(queryset=MedicalReport.objects.all(), required=False, allow_null=True)
    patient = serializers.PrimaryKeyRelatedField(queryset=User.objects.filter(role=User.Roles.PATIENT), required=False)
    prompt = serializers.CharField()
    attachment = serializers.FileField(required=False, allow_null=True)

    def validate(self, attrs):
        report = attrs.get("report")
        patient = attrs.get("patient")
        attachment = attrs.get("attachment")
        if not report and not attachment:
            raise serializers.ValidationError("Provide either a report or an attachment for analysis.")
        if report and patient and report.patient != patient:
            raise serializers.ValidationError("Report does not belong to the supplied patient.")
        if report and not patient:
            attrs["patient"] = report.patient
        if attachment and attachment.size > 5 * 1024 * 1024:
            raise serializers.ValidationError("Attachment must be 5MB or smaller for AI analysis.")
        return attrs

