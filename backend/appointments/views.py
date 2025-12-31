from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.permissions import IsAdmin, IsDoctor
from administration.utils import log_audit
from .models import Appointment, AppointmentNote
from .serializers import AppointmentNoteSerializer, AppointmentSerializer


class AppointmentViewSet(viewsets.ModelViewSet):
    serializer_class = AppointmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = Appointment.objects.select_related("patient", "doctor")
        if user.is_admin() or user.is_staff:
            return queryset
        if user.is_doctor():
            return queryset.filter(doctor=user)
        if user.is_patient():
            return queryset.filter(patient=user)
        if user.is_lab_tech():
            return queryset.none()
        return queryset.none()

    def perform_create(self, serializer):
        appointment = serializer.save()
        log_audit(
            action="APPOINTMENT_CREATED",
            performed_by=self.request.user,
            target_model="Appointment",
            target_reference=str(appointment.pk),
            metadata={"status": appointment.status, "doctor": appointment.doctor_id, "patient": appointment.patient_id},
        )

    def perform_update(self, serializer):
        appointment = serializer.save()
        log_audit(
            action="APPOINTMENT_UPDATED",
            performed_by=self.request.user,
            target_model="Appointment",
            target_reference=str(appointment.pk),
            metadata={"status": appointment.status},
        )

    def perform_destroy(self, instance):
        pk = instance.pk
        super().perform_destroy(instance)
        log_audit(
            action="APPOINTMENT_DELETED",
            performed_by=self.request.user,
            target_model="Appointment",
            target_reference=str(pk),
        )

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated, IsDoctor | IsAdmin])
    def add_note(self, request, pk=None):
        appointment = self.get_object()
        serializer = AppointmentNoteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        AppointmentNote.objects.create(
            appointment=appointment,
            author=request.user,
            content=serializer.validated_data["content"],
        )
        serializer = self.get_serializer(appointment)
        log_audit(
            action="APPOINTMENT_NOTE_ADDED",
            performed_by=request.user,
            target_model="Appointment",
            target_reference=str(appointment.pk),
        )
        return Response(serializer.data)

    @action(detail=False, methods=["get"], permission_classes=[permissions.IsAuthenticated, IsDoctor])
    def my_patients(self, request):
        patients = (
            Appointment.objects.filter(doctor=request.user)
            .select_related("patient")
            .order_by("patient__id")
        )
        unique_patients = {}
        for appointment in patients:
            patient = appointment.patient
            if patient.id not in unique_patients:
                unique_patients[patient.id] = {
                    "id": patient.id,
                    "name": patient.get_full_name() or patient.username,
                    "email": patient.email,
                    "phone_number": patient.phone_number,
                    "last_visit": appointment.scheduled_time,
                }
            else:
                current = unique_patients[patient.id]
                if appointment.scheduled_time > current["last_visit"]:
                    current["last_visit"] = appointment.scheduled_time

        return Response(list(unique_patients.values()))
