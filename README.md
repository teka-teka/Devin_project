# Video Transcriber

A browser-based application for transcribing audio and video files with timestamp support.

## Features

- Upload audio/video files for transcription
- Timestamp offset support (HH:MM:SS format)
- Real-time transcription with timestamps
- Drag and drop file upload
- Japanese language support

## Tech Stack

### Backend
- FastAPI
- faster-whisper (Whisper speech recognition)
- Python 3.12

### Frontend
- React + TypeScript
- Vite
- Tailwind CSS
- shadcn/ui components

## Getting Started

### Backend

```bash
cd video-transcriber-backend
poetry install
poetry run fastapi dev app/main.py
```

The backend will be available at http://localhost:8000

### Frontend

```bash
cd video-transcriber-frontend
npm install
npm run dev
```

The frontend will be available at http://localhost:5173

## API Endpoints

### POST /transcribe

Upload an audio/video file for transcription.

**Request:**
- `file`: Audio or video file (multipart/form-data)
- `start_timestamp`: Starting timestamp offset in HH:MM:SS format (default: "00:00:00")

**Response:**
```json
{
  "text": "Transcription with timestamps",
  "language": "detected language",
  "start_timestamp": "00:00:00"
}
```

## License

MIT
