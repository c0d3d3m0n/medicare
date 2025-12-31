import re

from django.conf import settings
from rest_framework import permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from administration.utils import log_audit
from .models import AIInsight
from .serializers import AIAnalysisRequestSerializer, AIInsightSerializer
from .services import GeminiClientError, call_gemini, extract_text_from_gemini_response
from accounts.permissions import IsAdmin


class AIInsightViewSet(viewsets.ModelViewSet):
    queryset = AIInsight.objects.all()
    serializer_class = AIInsightSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ["get", "delete", "head", "options"]

    def get_queryset(self):
        user = self.request.user
        queryset = AIInsight.objects.select_related("patient", "created_by", "report")
        if user.is_admin() or user.is_staff:
            return queryset
        if user.is_doctor():
            return queryset.filter(patient__primary_doctor=user) | queryset.filter(created_by=user)
        if user.is_patient():
            return queryset.filter(patient=user)
        if user.is_lab_tech():
            return queryset.filter(created_by=user)
        return queryset.none()

    def destroy(self, request, *args, **kwargs):
        insight = self.get_object()
        if not (request.user.is_admin() or insight.created_by_id == request.user.id):
            return Response({"detail": "You do not have permission to delete this insight."}, status=status.HTTP_403_FORBIDDEN)
        log_audit(
            action="AI_INSIGHT_DELETED",
            performed_by=request.user,
            target_model="AIInsight",
            target_reference=str(insight.pk),
        )
        return super().destroy(request, *args, **kwargs)


class GeminiAnalysisView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        if not settings.AI_ASSISTANT_ENABLED:
            return Response(
                {"detail": "AI assistant is currently disabled. Configure GEMINI_API_KEY to enable this feature."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        serializer = AIAnalysisRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        report = serializer.validated_data.get("report")
        patient = serializer.validated_data["patient"]
        prompt = serializer.validated_data["prompt"]
        attachment = serializer.validated_data.get("attachment")

        insight = AIInsight.objects.create(
            patient=patient,
            report=report,
            prompt=prompt,
            created_by=request.user,
        )
        log_audit(
            action="AI_ANALYSIS_REQUESTED",
            performed_by=request.user,
            target_model="AIInsight",
            target_reference=str(insight.pk),
            metadata={"patient": patient.id, "report": report.id if report else None},
        )

        try:
            file_for_analysis = attachment or (report.file if report else None)
            response_data = call_gemini(prompt=prompt, attachment=file_for_analysis)
            summary_text = extract_text_from_gemini_response(response_data)
            if summary_text:
                lines = [line.strip() for line in summary_text.splitlines() if line.strip()]
                formatted_lines = []
                in_list = False

                def close_list():
                    nonlocal in_list
                    if in_list:
                        formatted_lines.append("</ul>")
                        in_list = False

                for line in lines:
                    line = re.sub(r"\*\*(.*?)\*\*", r"<strong>\1</strong>", line)
                    if line.startswith(("- ", "• ")):
                        if not in_list:
                            formatted_lines.append("<ul>")
                            in_list = True
                        formatted_lines.append(f"<li>{line[2:].strip()}</li>")
                        continue

                    close_list()

                    stripped_line = re.sub(r"<strong>|</strong>", "", line)
                    if stripped_line.endswith(":"):
                        formatted_lines.append(f"<h4>{stripped_line[:-1].strip()}</h4>")
                    elif stripped_line.lower().startswith("summary"):
                        formatted_lines.append(f"<h3>{stripped_line}</h3>")
                    else:
                        formatted_lines.append(f"<p>{line}</p>")

                close_list()
                summary_text = "\n".join(formatted_lines)

            insight.response = response_data
            insight.summary = summary_text
            insight.recommendations = summary_text
            insight.status = AIInsight.Status.COMPLETED
            insight.save()

            if report and summary_text:
                report.ai_summary = summary_text
                report.save(update_fields=["ai_summary"])

            log_audit(
                action="AI_ANALYSIS_COMPLETED",
                performed_by=request.user,
                target_model="AIInsight",
                target_reference=str(insight.pk),
                metadata={"patient": patient.id},
            )

            return Response(AIInsightSerializer(insight).data, status=status.HTTP_201_CREATED)

        except GeminiClientError as exc:
            insight.status = AIInsight.Status.FAILED
            insight.error_message = str(exc)
            insight.save(update_fields=["status", "error_message"])
            log_audit(
                action="AI_ANALYSIS_FAILED",
                performed_by=request.user,
                target_model="AIInsight",
                target_reference=str(insight.pk),
                metadata={"error": str(exc)},
            )
            return Response({"detail": str(exc)}, status=status.HTTP_502_BAD_GATEWAY)


class AIAssistantStatusView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response({"enabled": settings.AI_ASSISTANT_ENABLED})
