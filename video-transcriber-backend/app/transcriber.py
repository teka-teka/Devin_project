from faster_whisper import WhisperModel


def hms_to_seconds(hms: str) -> float:
    """Convert HH:MM:SS format to seconds."""
    h, m, s = hms.split(":")
    return int(h) * 3600 + int(m) * 60 + float(s)


def seconds_to_hms(seconds: float) -> str:
    """Convert seconds to HH:MM:SS.mmm format."""
    seconds = max(0, seconds)
    h = int(seconds // 3600)
    m = int((seconds % 3600) // 60)
    s = seconds % 60
    return f"{h:02}:{m:02}:{s:06.3f}"


class WhisperTranscriber:
    def __init__(self, model_size: str = "base"):
        self.model = WhisperModel(model_size, device="cpu", compute_type="int8")

    def transcribe(self, file_path: str, start_timestamp: str = "00:00:00") -> tuple[str, str]:
        """
        Transcribe audio/video file and return formatted text with timestamps.
        
        Args:
            file_path: Path to the audio/video file
            start_timestamp: Starting timestamp offset in HH:MM:SS format
            
        Returns:
            Tuple of (transcription text, detected language)
        """
        try:
            offset_sec = hms_to_seconds(start_timestamp)
            
            segments, info = self.model.transcribe(file_path, beam_size=5)
            
            lines = []
            for segment in segments:
                start = seconds_to_hms(segment.start + offset_sec)
                end = seconds_to_hms(segment.end + offset_sec)
                lines.append(f"[{start} - {end}] {segment.text}")
            
            if not lines:
                return "音声が検出できませんでした。", "auto"
            
            return "\n".join(lines), info.language
            
        except Exception as e:
            return f"書き起こし中にエラーが発生しました:\n{e}", "error"
