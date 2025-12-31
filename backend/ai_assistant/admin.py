from django.contrib import admin

from .models import AIInsight


@admin.register(AIInsight)
class AIInsightAdmin(admin.ModelAdmin):
    list_display = ("patient", "status", "created_by", "created_at")
    list_filter = ("status", "created_at")
    search_fields = ("patient__username", "created_by__username", "prompt")
