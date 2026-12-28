"""Standalone Python FastAPI backend equivalent for MindEase (export/local use).

Note: The hosted preview runs the Node.js/Express server in server.ts because
the runtime container requires Node.js on port 3000. You can run this FastAPI
backend locally after exporting the project:

    pip install -r python_backend/requirements.txt
    uvicorn python_backend.main:app --host 0.0.0.0 --port 3000 --reload
"""

import math
import os
from typing import Any, List, Optional

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from google import genai
from pydantic import BaseModel

load_dotenv()

app = FastAPI(title="MindEase Python Backend", version="1.0.0")


class HistoryMessage(BaseModel):
    sender: str
    content: str


class AiCoachRequest(BaseModel):
    prompt: str
    history: Optional[List[HistoryMessage]] = None


@app.post("/api/ai-coach")
async def ai_coach(body: AiCoachRequest) -> dict[str, str]:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY is not configured on the server.",
        )

    client = genai.Client(api_key=api_key)
    system_instruction = (
        "You are Lumina, the MindEase empathetic wellness AI Coach. Your purpose "
        "is to provide warm, gentle, grounding, non-judgmental guidance for "
        "stress, anxiety, focus, sleep, relationship mindfulness, and personal "
        "growth. Keep your tone calm, concise, supportive, and restorative."
    )

    chat_lines = []
    for item in body.history or []:
        role = "User" if item.sender == "user" else "Lumina"
        chat_lines.append(f"{role}: {item.content}")
    chat_contents = "\n".join(chat_lines)

    full_prompt = (
        f"{system_instruction}\n\nRecent conversation:\n{chat_contents}\n"
        f"User: {body.prompt}\nLumina:"
    )

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=full_prompt,
        )
        reply = response.text or (
            "I'm right here with you. Take a deep breath. How can I support your peace today?"
        )
        return {"reply": reply}
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate AI response: {exc}",
        ) from exc


@app.get("/api/reverse-geocode")
async def reverse_geocode(
    lat: float = Query(..., description="Latitude between -90 and 90"),
    lng: float = Query(..., description="Longitude between -180 and 180"),
) -> dict[str, Any]:
    if not (math.isfinite(lat) and math.isfinite(lng)) or not (-90 <= lat <= 90) or not (-180 <= lng <= 180):
        raise HTTPException(status_code=400, detail="Invalid latitude or longitude coordinates.")

    api_key = os.getenv("VITE_GOOGLE_MAPS_API_KEY") or os.getenv("GOOGLE_MAPS_PLATFORM_KEY")
    if not api_key:
        raise HTTPException(status_code=503, detail="Google Maps API key is not configured.")

    async with httpx.AsyncClient(timeout=10.0) as client:
        resp = await client.get(
            "https://maps.googleapis.com/maps/api/geocode/json",
            params={"latlng": f"{lat},{lng}", "key": api_key},
        )

    if resp.status_code == 429:
        raise HTTPException(status_code=429, detail="quota_exceeded")

    data = resp.json()
    status = data.get("status")
    if status in ("OVER_QUERY_LIMIT", "RESOURCE_EXHAUSTED"):
        raise HTTPException(status_code=429, detail="quota_exceeded")

    results = data.get("results") or []
    if status == "OK" and results and results[0].get("formatted_address"):
        return {"address": results[0]["formatted_address"]}

    raise HTTPException(status_code=404, detail="Address not found for those coordinates.")


@app.get("/api/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "MindEase FastAPI Backend"}
