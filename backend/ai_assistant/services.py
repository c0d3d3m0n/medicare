import base64
import mimetypes
import os
from typing import Any, Dict, Optional

import requests
from django.core.files import File

DEFAULT_GEMINI_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"


class GeminiClientError(Exception):
    """Raised when the Gemini API returns an error response."""


def _encode_file(file: File) -> Dict[str, str]:
    file.open("rb")
    data = file.read()
    file.close()

    mime_type = getattr(file, "content_type", None)
    if not mime_type and getattr(file, "name", None):
        mime_type = mimetypes.guess_type(file.name)[0]
    if not mime_type:
        mime_type = "application/pdf"

    return {
        "mime_type": mime_type,
        "data": base64.b64encode(data).decode("utf-8"),
    }


def call_gemini(prompt: str, attachment: Optional[File] = None) -> Dict[str, Any]:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise GeminiClientError("Gemini API key not configured. Set GEMINI_API_KEY in the environment.")

    endpoint = os.getenv("GEMINI_API_ENDPOINT", DEFAULT_GEMINI_ENDPOINT)

    contents = []
    if attachment:
        contents.append({"role": "user", "parts": [{"inline_data": _encode_file(attachment)}]})

    contents.append({"role": "user", "parts": [{"text": prompt}]})

    payload = {"contents": contents}
    headers = {"Content-Type": "application/json"}
    params = {"key": api_key}

    response = requests.post(endpoint, json=payload, headers=headers, params=params, timeout=60)
    if response.status_code >= 400:
        raise GeminiClientError(f"Gemini API error: {response.status_code} {response.text}")
    return response.json()


def extract_text_from_gemini_response(data: Dict[str, Any]) -> str:
    candidates = data.get("candidates", [])
    if not candidates:
        return ""
    parts = candidates[0].get("content", {}).get("parts", [])
    texts = [part.get("text", "") for part in parts if "text" in part]
    return "\n".join(filter(None, texts))

