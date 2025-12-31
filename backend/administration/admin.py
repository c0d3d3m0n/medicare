from django.contrib import admin

from .models import AuditLog


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ("action", "performed_by", "target_model", "created_at")
    list_filter = ("action", "created_at")
    search_fields = ("action", "target_model", "target_reference", "metadata")
