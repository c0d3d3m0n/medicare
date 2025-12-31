from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    CustomTokenObtainPairView,
    DoctorDirectoryView,
    MeView,
    PatientDirectoryView,
    RegisterView,
    UserViewSet,
    AdminCreateAdminView,
)

router = DefaultRouter()
router.register("users", UserViewSet, basename="user")


urlpatterns = [
    path("auth/register/", RegisterView.as_view(), name="auth-register"),
    path("auth/token/", CustomTokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("auth/me/", MeView.as_view(), name="auth-me"),
    path("directory/doctors/", DoctorDirectoryView.as_view(), name="doctor-directory"),
    path("directory/patients/", PatientDirectoryView.as_view(), name="patient-directory"),
    path("admin/create/", AdminCreateAdminView.as_view(), name="admin-create"),
    path("", include(router.urls)),
]

