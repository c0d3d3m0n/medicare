from rest_framework import permissions, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from accounts.permissions import IsAdmin
from appointments.models import Appointment
from records.models import MedicalReport
from ai_assistant.models import AIInsight

from .models import AuditLog
from .serializers import AuditLogSerializer


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.select_related("performed_by")
    serializer_class = AuditLogSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdmin]


class SystemOverviewView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAdmin]

    def get(self, request):
        data = {
            "users": {
                "total": User.objects.count(),
                "patients": User.objects.filter(role=User.Roles.PATIENT).count(),
                "doctors": User.objects.filter(role=User.Roles.DOCTOR).count(),
                "lab_techs": User.objects.filter(role=User.Roles.LAB_TECH).count(),
                "admins": User.objects.filter(role=User.Roles.ADMIN).count(),
            },
            "appointments": {
                "total": Appointment.objects.count(),
                "upcoming": Appointment.objects.filter(status=Appointment.Status.CONFIRMED).count(),
            },
            "reports": {
                "total": MedicalReport.objects.count(),
                "verified": MedicalReport.objects.filter(verified_by_doctor=True).count(),
            },
            "ai_insights": {
                "total": AIInsight.objects.count(),
                "completed": AIInsight.objects.filter(status=AIInsight.Status.COMPLETED).count(),
            },
        }
        return Response(data)
