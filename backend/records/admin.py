from django.contrib import admin

from .models import MedicalReport, ReportAccessLog


@admin.register(MedicalReport)
class MedicalReportAdmin(admin.ModelAdmin):
    list_display = ("title", "patient", "report_type", "uploaded_by", "created_at", "verified_by_doctor")
    list_filter = ("report_type", "verified_by_doctor", "created_at")
    search_fields = ("title", "patient__username", "uploaded_by__username")


@admin.register(ReportAccessLog)
class ReportAccessLogAdmin(admin.ModelAdmin):
    list_display = ("report", "accessed_by", "action", "created_at")
    search_fields = ("report__title", "accessed_by__username", "action")
