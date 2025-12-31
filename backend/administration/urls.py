from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import AuditLogViewSet, SystemOverviewView

router = DefaultRouter()
router.register("audit-logs", AuditLogViewSet, basename="audit-log")

urlpatterns = [
    path("overview/", SystemOverviewView.as_view(), name="system-overview"),
    path("", include(router.urls)),
]

