from faster_whisper import WhisperModel
import sys
import json
import os

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")


def main():
    if len(sys.argv) < 2:
        print(json.dumps({
            "success": False,
            "error": "Thiếu file video/audio"
        }, ensure_ascii=False))
        return

    file_path = sys.argv[1]

    if not os.path.exists(file_path):
        print(json.dumps({
            "success": False,
            "error": "File không tồn tại"
        }, ensure_ascii=False))
        return

    try:
        model = WhisperModel(
            "small",
            device="cpu",
            compute_type="int8"
        )

        segments, info = model.transcribe(
    file_path,
    beam_size=5,
    vad_filter=False,
    condition_on_previous_text=False
)

        result = []

        for segment in segments:
            text = segment.text.strip()

            if text:
                result.append({
                    "start": round(segment.start, 2),
                    "end": round(segment.end, 2),
                    "text": text
                })

        print(json.dumps({
            "success": True,
            "language": info.language,
            "segments": result
        }, ensure_ascii=False))

    except Exception as e:
        print(json.dumps({
            "success": False,
            "error": str(e)
        }, ensure_ascii=False))


if __name__ == "__main__":
    main()