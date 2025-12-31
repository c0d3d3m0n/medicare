import uuid

from django.conf import settings
from django.db import models

from accounts.models import TimeStampedModel, User
from appointments.models import Appointment


def report_upload_path(instance, filename):
    extension = filename.split(".")[-1]
    return f"reports/{instance.patient_id}/{uuid.uuid4()}.{extension}"


class MedicalReport(TimeStampedModel):
    class ReportType(models.TextChoices):
        LAB = "LAB", "Lab Report"
        PRESCRIPTION = "PRESCRIPTION", "Prescription"
        IMAGING = "IMAGING", "Imaging"
        OTHER = "OTHER", "Other"

    patient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="medical_reports",
        limit_choices_to={"role": User.Roles.PATIENT},
    )
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="uploaded_reports",
    )
    overseeing_doctor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_reports",
        limit_choices_to={"role": User.Roles.DOCTOR},
    )
    appointment = models.ForeignKey(Appointment, on_delete=models.SET_NULL, null=True, blank=True)
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    report_type = models.CharField(max_length=20, choices=ReportType.choices, default=ReportType.LAB)
    file = models.FileField(upload_to=report_upload_path)
    file_size = models.PositiveIntegerField(default=0)
    verified_by_doctor = models.BooleanField(default=False)
    ai_summary = models.TextField(blank=True)

    class Meta:
        ordering = ("-created_at",)

    def __str__(self):
        return f"Report({self.title} for {self.patient})"

    def save(self, *args, **kwargs):
        if self.file and hasattr(self.file, "size"):
            self.file_size = self.file.size
        super().save(*args, **kwargs)


class ReportAccessLog(TimeStampedModel):
    report = models.ForeignKey(MedicalReport, on_delete=models.CASCADE, related_name="access_logs")
    accessed_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    action = models.CharField(max_length=50, default="VIEWED")
    metadata = models.JSONField(default=dict, blank=True)

    class Meta:
        ordering = ("-created_at",)

    def __str__(self):
        return f"{self.accessed_by} {self.action} {self.report}"
