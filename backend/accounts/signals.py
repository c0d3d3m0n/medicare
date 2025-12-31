from django.db.models.signals import post_save
from django.dispatch import receiver

from .models import AdminProfile, DoctorProfile, LabTechnicianProfile, PatientProfile, User


@receiver(post_save, sender=User)
def create_role_profile(sender, instance: User, created: bool, **kwargs):
    if not created:
        return

    if instance.role == User.Roles.PATIENT:
        PatientProfile.objects.get_or_create(user=instance)
    elif instance.role == User.Roles.DOCTOR:
        DoctorProfile.objects.get_or_create(user=instance)
    elif instance.role == User.Roles.LAB_TECH:
        LabTechnicianProfile.objects.get_or_create(user=instance)
    elif instance.role == User.Roles.ADMIN:
        AdminProfile.objects.get_or_create(user=instance)


@receiver(post_save, sender=User)
def save_role_profile(sender, instance: User, **kwargs):
    """Ensure related profiles are saved when the user updates."""
    if instance.role == User.Roles.PATIENT and hasattr(instance, "patient_profile"):
        instance.patient_profile.save()
    elif instance.role == User.Roles.DOCTOR and hasattr(instance, "doctor_profile"):
        instance.doctor_profile.save()
    elif instance.role == User.Roles.LAB_TECH and hasattr(instance, "lab_profile"):
        instance.lab_profile.save()
    elif instance.role == User.Roles.ADMIN and hasattr(instance, "admin_profile"):
        instance.admin_profile.save()

