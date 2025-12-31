from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.permissions import IsAdmin, IsDoctor, IsLabTechnician
from administration.utils import log_audit
from .models import MedicalReport, ReportAccessLog
from .serializers import MedicalReportSerializer, ReportAccessLogSerializer


class MedicalReportViewSet(viewsets.ModelViewSet):
    queryset = MedicalReport.objects.select_related("patient", "uploaded_by", "overseeing_doctor")
    serializer_class = MedicalReportSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = super().get_queryset()
        if user.is_admin() or user.is_staff:
            return queryset
        if user.is_doctor():
            return (queryset.filter(patient__primary_doctor=user) | queryset.filter(overseeing_doctor=user)).distinct()
        if user.is_lab_tech():
            return queryset.filter(uploaded_by=user)
        if user.is_patient():
            return queryset.filter(patient=user)
        return queryset.none()

    def perform_create(self, serializer):
        report = serializer.save()
        log_audit(
            action="REPORT_UPLOADED",
            performed_by=self.request.user,
            target_model="MedicalReport",
            target_reference=str(report.pk),
            metadata={"patient": report.patient_id, "report_type": report.report_type},
        )

    def retrieve(self, request, *args, **kwargs):
        report = self.get_object()
        if request.user.is_authenticated:
            ReportAccessLog.objects.create(
                report=report,
                accessed_by=request.user,
                action="VIEWED",
                metadata={"path": str(request.path)},
            )
            log_audit(
                action="REPORT_VIEWED",
                performed_by=request.user,
                target_model="MedicalReport",
                target_reference=str(report.pk),
            )
        serializer = self.get_serializer(report)
        return Response(serializer.data)

    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated, IsDoctor | IsAdmin])
    def verify(self, request, pk=None):
        report = self.get_object()
        report.verified_by_doctor = True
        report.overseeing_doctor = request.user if request.user.is_doctor() else report.overseeing_doctor
        report.save()
        serializer = self.get_serializer(report)
        log_audit(
            action="REPORT_VERIFIED",
            performed_by=request.user,
            target_model="MedicalReport",
            target_reference=str(report.pk),
        )
        return Response(serializer.data)


class ReportAccessLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ReportAccessLog.objects.select_related("report", "accessed_by")
    serializer_class = ReportAccessLogSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdmin]
