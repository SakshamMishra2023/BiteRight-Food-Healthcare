from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
import json
import base64
from datetime import datetime
from dotenv import load_dotenv

# Google AI imports
from google import genai
from google.genai import types

# Firestore imports
from google.cloud import firestore

load_dotenv()

app = FastAPI(title="BiteRight API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

API_KEY = os.environ.get("GOOGLE_API_KEY")
if API_KEY:
    client = genai.Client(api_key=API_KEY)
else:
    client = None
    print("WARNING: GOOGLE_API_KEY not set.")

GCP_PROJECT_ID = os.environ.get("GCP_PROJECT_ID")

# Initialize Firestore
try:
    if GCP_PROJECT_ID and GCP_PROJECT_ID != "your-gcp-project-id":
        db = firestore.Client(project=GCP_PROJECT_ID)
    else:
        # Fallback to default project if available
        db = firestore.Client()
except Exception as e:
    db = None
    print(f"WARNING: Could not initialize Firestore. {e}")

class AnalyzeRequest(BaseModel):
    image: str # Base64 encoded string
    context: str

@app.post("/analyze")
async def analyze_meal(request: AnalyzeRequest):
    if not client:
        raise HTTPException(status_code=500, detail="Gemini API is not configured.")
    
    try:
        # Prompt for Gemini
        prompt = f"""
        You are a behavioral nutrition coach. Analyze the meal in this image and the user's context (mood/physical state). 
        User Context: {request.context}
        Provide ONE simple, actionable micro-habit for their next meal. 
        Return ONLY a structured JSON object exactly like this, no markdown block or additional text: 
        {{"food": "string", "habit": "string", "why": "string"}}
        """

        # If the base64 string has the data URI scheme attached, strip it
        base64_data = request.image
        if "," in base64_data:
            base64_data = base64_data.split(",")[1]

        image_part = types.Part.from_bytes(
            data=base64.b64decode(base64_data),
            mime_type="image/jpeg",
        )

        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=[prompt, image_part]
        )
        response_text = response.text.strip()
        
        # Clean up formatting
        if response_text.startswith("```json"):
            response_text = response_text[7:]
        if response_text.startswith("```"):
            response_text = response_text[3:]
        if response_text.endswith("```"):
            response_text = response_text[:-3]

        ai_data = json.loads(response_text)
        
        # Save to Firestore
        if db:
            doc_data = {
                "timestamp": datetime.utcnow().isoformat() + "Z",
                "food": ai_data.get("food", ""),
                "habit": ai_data.get("habit", ""),
                "context": request.context
            }
            db.collection("history").add(doc_data)
        
        return ai_data
        
    except Exception as e:
        print(f"Error during analysis: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/history")
async def get_history():
    if not db:
         return {"history": []} # Return empty or handle gracefully if no DB
    try:
        docs = db.collection("history").order_by("timestamp", direction=firestore.Query.DESCENDING).limit(10).stream()
        history = []
        for doc in docs:
            item = doc.to_dict()
            item['id'] = doc.id
            history.append(item)
        return {"history": history}
    except Exception as e:
        print(f"Error getting history: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
