# pyrefly: ignore [missing-import]
from faster_whisper import WhisperModel
import sys
import json
import os

sys.stdout.reconfigure(encoding="utf-8")

def main():
    if len(sys.argv) < 2:
        print(json.dumps({
            "success": False,
            "error": "Thiếu đường dẫn file audio"
        }, ensure_ascii=False))
        return

    audio_path = sys.argv[1]

    if not os.path.exists(audio_path):
        print(json.dumps({
            "success": False,
            "error": f"File không tồn tại: {audio_path}"
        }, ensure_ascii=False))
        return

    try:
        model = WhisperModel(
            "base",
            device="cpu",
            compute_type="int8"
        )

        segments, info = model.transcribe(
            audio_path,
            beam_size=5,
            language="vi"
        )

        text = ""

        for segment in segments:
            text += segment.text + " "

        print(json.dumps({
            "success": True,
            "text": text.strip()
        }, ensure_ascii=False))

    except Exception as e:
        print(json.dumps({
            "success": False,
            "error": str(e)
        }, ensure_ascii=False))

if __name__ == "__main__":
    main()