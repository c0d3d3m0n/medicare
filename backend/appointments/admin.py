from django.contrib import admin

from .models import Appointment, AppointmentNote


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ("patient", "doctor", "scheduled_time", "status")
    list_filter = ("status", "doctor", "scheduled_time")
    search_fields = ("patient__username", "doctor__username", "reason")


@admin.register(AppointmentNote)
class AppointmentNoteAdmin(admin.ModelAdmin):
    list_display = ("appointment", "author", "created_at")
    search_fields = ("appointment__patient__username", "author__username", "content")
