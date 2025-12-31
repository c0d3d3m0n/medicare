from django.conf import settings
from django.contrib.auth.models import AbstractUser
from django.core.validators import RegexValidator
from django.db import models


class User(AbstractUser):
    """Custom user with role-based access control."""

    class Roles(models.TextChoices):
        PATIENT = "PATIENT", "Patient"
        DOCTOR = "DOCTOR", "Doctor"
        LAB_TECH = "LAB_TECH", "Lab Technician"
        ADMIN = "ADMIN", "Administrator"

    role = models.CharField(max_length=20, choices=Roles.choices, default=Roles.PATIENT)
    phone_regex = RegexValidator(
        regex=r"^\+?[0-9]{7,15}$",
        message="Phone number must be entered in the format: '+999999999'. Up to 15 digits allowed.",
    )
    phone_number = models.CharField(max_length=17, validators=[phone_regex], blank=True)
    date_of_birth = models.DateField(null=True, blank=True)

    def is_patient(self) -> bool:
        return self.role == self.Roles.PATIENT

    def is_doctor(self) -> bool:
        return self.role == self.Roles.DOCTOR

    def is_lab_tech(self) -> bool:
        return self.role == self.Roles.LAB_TECH

    def is_admin(self) -> bool:
        return self.role == self.Roles.ADMIN


class TimeStampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class PatientProfile(TimeStampedModel):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="patient_profile")
    medical_history = models.TextField(blank=True)
    primary_doctor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="primary_patients",
        limit_choices_to={"role": User.Roles.DOCTOR},
    )

    def __str__(self) -> str:
        return f"PatientProfile({self.user.get_full_name() or self.user.username})"


class DoctorProfile(TimeStampedModel):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="doctor_profile")
    specialization = models.CharField(max_length=255, blank=True)
    bio = models.TextField(blank=True)
    consultation_duration = models.PositiveIntegerField(default=30, help_text="Default consultation duration in minutes.")

    def __str__(self) -> str:
        return f"DoctorProfile({self.user.get_full_name() or self.user.username})"


class LabTechnicianProfile(TimeStampedModel):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="lab_profile")
    lab_name = models.CharField(max_length=255, blank=True)

    def __str__(self) -> str:
        return f"LabTechnicianProfile({self.user.get_full_name() or self.user.username})"


class AdminProfile(TimeStampedModel):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="admin_profile")
    title = models.CharField(max_length=255, blank=True)

    def __str__(self) -> str:
        return f"AdminProfile({self.user.get_full_name() or self.user.username})"
