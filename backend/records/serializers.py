from rest_framework import serializers

from accounts.models import User
from .models import MedicalReport, ReportAccessLog


class ReportAccessLogSerializer(serializers.ModelSerializer):
    accessed_by_name = serializers.CharField(source="accessed_by.get_full_name", read_only=True)

    class Meta:
        model = ReportAccessLog
        fields = ["id", "accessed_by", "accessed_by_name", "action", "metadata", "created_at"]
        read_only_fields = ["id", "accessed_by", "accessed_by_name", "created_at"]


class MedicalReportSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source="patient.get_full_name", read_only=True)
    uploaded_by_name = serializers.CharField(source="uploaded_by.get_full_name", read_only=True)
    overseeing_doctor_name = serializers.CharField(source="overseeing_doctor.get_full_name", read_only=True)
    access_logs = ReportAccessLogSerializer(many=True, read_only=True)

    class Meta:
        model = MedicalReport
        fields = [
            "id",
            "patient",
            "patient_name",
            "uploaded_by",
            "uploaded_by_name",
            "overseeing_doctor",
            "overseeing_doctor_name",
            "appointment",
            "title",
            "description",
            "report_type",
            "file",
            "file_size",
            "verified_by_doctor",
            "ai_summary",
            "access_logs",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "uploaded_by",
            "uploaded_by_name",
            "file_size",
            "ai_summary",
            "access_logs",
            "created_at",
            "updated_at",
        ]

    def validate_patient(self, patient: User):
        if not patient.is_patient():
            raise serializers.ValidationError("Selected user is not a patient.")
        return patient

    def validate_file(self, file):
        max_size_mb = 10
        if file.size > max_size_mb * 1024 * 1024:
            raise serializers.ValidationError(f"Max file size is {max_size_mb} MB.")
        allowed_types = ["application/pdf", "image/png", "image/jpeg"]
        if file.content_type not in allowed_types:
            raise serializers.ValidationError("Unsupported file type. Upload PDF or image files.")
        return file

    def create(self, validated_data):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            validated_data["uploaded_by"] = request.user
        return super().create(validated_data)

