from datetime import timedelta

from django.conf import settings
from django.db import models
from django.utils import timezone

from accounts.models import TimeStampedModel, User


class Appointment(TimeStampedModel):
    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        CONFIRMED = "CONFIRMED", "Confirmed"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"

    patient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="patient_appointments",
        limit_choices_to={"role": User.Roles.PATIENT},
    )
    doctor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="doctor_appointments",
        limit_choices_to={"role": User.Roles.DOCTOR},
    )
    scheduled_time = models.DateTimeField()
    duration_minutes = models.PositiveIntegerField(default=30)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    reason = models.TextField(blank=True)
    notes = models.TextField(blank=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="created_appointments",
    )

    class Meta:
        ordering = ("-scheduled_time",)
        indexes = [
            models.Index(fields=["doctor", "scheduled_time"]),
            models.Index(fields=["patient", "scheduled_time"]),
        ]

    @property
    def end_time(self):
        return self.scheduled_time + timedelta(minutes=self.duration_minutes)

    def clean(self):
        if self.scheduled_time < timezone.now() - timedelta(minutes=1):
            raise models.ValidationError("Scheduled time must be in the future.")

    def __str__(self):
        return f"Appointment({self.patient} with {self.doctor} at {self.scheduled_time})"


class AppointmentNote(TimeStampedModel):
    appointment = models.ForeignKey(Appointment, on_delete=models.CASCADE, related_name="notes_entries")
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    content = models.TextField()

    class Meta:
        ordering = ("-created_at",)

    def __str__(self):
        return f"Note by {self.author} on {self.appointment}"
