from django.urls import path

from .views import AIInsightViewSet, AIAssistantStatusView, GeminiAnalysisView

insight_list = AIInsightViewSet.as_view({"get": "list"})
insight_detail = AIInsightViewSet.as_view({"get": "retrieve", "delete": "destroy"})

urlpatterns = [
    path("analyze/", GeminiAnalysisView.as_view(), name="ai-analyze"),
    path("status/", AIAssistantStatusView.as_view(), name="ai-status"),
    path("insights/", insight_list, name="ai-insight-list"),
    path("insights/<int:pk>/", insight_detail, name="ai-insight-detail"),
]

