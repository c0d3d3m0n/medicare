from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import MedicalReportViewSet, ReportAccessLogViewSet

router = DefaultRouter()
router.register("reports", MedicalReportViewSet, basename="medical-report")
router.register("access-logs", ReportAccessLogViewSet, basename="report-access-log")

urlpatterns = [
    path("", include(router.urls)),
]

