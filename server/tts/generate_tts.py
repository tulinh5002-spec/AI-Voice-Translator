import sys
import json
import asyncio
# pyrefly: ignore [missing-import]
import edge_tts
import os

sys.stdout.reconfigure(encoding="utf-8")

VOICE_MAP = {
    "Vietnamese": "vi-VN-HoaiMyNeural",
    "English": "en-US-JennyNeural",
    "Japanese": "ja-JP-NanamiNeural",
    "Korean": "ko-KR-SunHiNeural",
    "Chinese": "zh-CN-XiaoxiaoNeural",
    "French": "fr-FR-DeniseNeural",
}

async def main():
    if len(sys.argv) < 4:
        print(json.dumps({
            "success": False,
            "error": "Thiếu tham số: text, language, output_path"
        }, ensure_ascii=False))
        return

    text = sys.argv[1]
    language = sys.argv[2]
    output_path = sys.argv[3]

    voice = VOICE_MAP.get(language, "vi-VN-HoaiMyNeural")

    try:
        os.makedirs(os.path.dirname(output_path), exist_ok=True)

        communicate = edge_tts.Communicate(text, voice)
        await communicate.save(output_path)

        print(json.dumps({
            "success": True,
            "audioPath": output_path
        }, ensure_ascii=False))

    except Exception as e:
        print(json.dumps({
            "success": False,
            "error": str(e)
        }, ensure_ascii=False))

if __name__ == "__main__":
    asyncio.run(main())