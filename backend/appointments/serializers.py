from datetime import timedelta

from django.utils import timezone
from rest_framework import serializers

from accounts.models import User
from .models import Appointment, AppointmentNote


class AppointmentNoteSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.get_full_name", read_only=True)

    class Meta:
        model = AppointmentNote
        fields = ["id", "author", "author_name", "content", "created_at"]
        read_only_fields = ["id", "author", "author_name", "created_at"]


class AppointmentSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source="patient.get_full_name", read_only=True)
    doctor_name = serializers.CharField(source="doctor.get_full_name", read_only=True)
    notes_entries = AppointmentNoteSerializer(many=True, read_only=True)

    class Meta:
        model = Appointment
        fields = [
            "id",
            "patient",
            "patient_name",
            "doctor",
            "doctor_name",
            "scheduled_time",
            "duration_minutes",
            "status",
            "reason",
            "notes",
            "created_at",
            "updated_at",
            "notes_entries",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "notes_entries"]
        extra_kwargs = {
            "patient": {"required": False},
        }

    def validate(self, attrs):
        scheduled_time = attrs.get("scheduled_time", getattr(self.instance, "scheduled_time", None))
        duration = attrs.get("duration_minutes", getattr(self.instance, "duration_minutes", 30))
        doctor = attrs.get("doctor", getattr(self.instance, "doctor", None))

        if scheduled_time and scheduled_time < timezone.now() - timedelta(minutes=1):
            raise serializers.ValidationError({"scheduled_time": "Appointment must be scheduled in the future."})

        if doctor and scheduled_time:
            conflict_qs = Appointment.objects.filter(doctor=doctor).exclude(status=Appointment.Status.CANCELLED)
            if self.instance:
                conflict_qs = conflict_qs.exclude(pk=self.instance.pk)
            end_time = scheduled_time + timedelta(minutes=duration)
            conflict_qs = conflict_qs.filter(
                scheduled_time__lt=end_time,
                scheduled_time__gte=scheduled_time - timedelta(minutes=duration),
            )
            if conflict_qs.exists():
                raise serializers.ValidationError({"scheduled_time": "Doctor already has an appointment in this slot."})

        patient = attrs.get("patient") or getattr(self.instance, "patient", None)
        if patient and isinstance(patient, User) and not patient.is_patient():
            raise serializers.ValidationError({"patient": "Selected user is not registered as a patient."})

        if doctor and isinstance(doctor, User) and not doctor.is_doctor():
            raise serializers.ValidationError({"doctor": "Selected user is not registered as a doctor."})

        return attrs

    def create(self, validated_data):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            validated_data["created_by"] = request.user
            if request.user.is_patient():
                validated_data.setdefault("patient", request.user)
        return super().create(validated_data)

