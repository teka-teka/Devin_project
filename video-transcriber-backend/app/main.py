import os
import tempfile
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.transcriber import WhisperTranscriber

app = FastAPI()

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

transcriber = WhisperTranscriber(model_size="base")


class TranscriptionResponse(BaseModel):
    text: str
    language: str
    start_timestamp: str


@app.get("/healthz")
async def healthz():
    return {"status": "ok"}


@app.post("/transcribe", response_model=TranscriptionResponse)
async def transcribe_file(
    file: UploadFile = File(...),
    start_timestamp: str = Form(default="00:00:00")
):
    """
    Transcribe an uploaded audio/video file.
    
    Args:
        file: Audio or video file to transcribe
        start_timestamp: Starting timestamp offset in HH:MM:SS format
        
    Returns:
        Transcription result with timestamps
    """
    with tempfile.NamedTemporaryFile(delete=False, suffix=os.path.splitext(file.filename)[1]) as tmp:
        content = await file.read()
        tmp.write(content)
        tmp_path = tmp.name
    
    try:
        text, language = transcriber.transcribe(tmp_path, start_timestamp)
        return TranscriptionResponse(
            text=text,
            language=language,
            start_timestamp=start_timestamp
        )
    finally:
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)
