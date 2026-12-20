# API Contract (v0.1)

Shared contract between Frontend (React + Vite) and Backend (FastAPI).
Both developers must update this file via PR before changing API shapes.

## Supported Languages
- `en-US` — English
- `am-ET` — Amharic (አማርኛ)

## Standard Error Envelope
All non-2xx responses should follow this structure:

```json
{
  "error": {
    "code": "STRING_CODE",
    "message": "Human-readable error message",
    "details": null
  }
}