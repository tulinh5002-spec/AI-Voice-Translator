import sys
import json
import asyncio
import edge_tts

sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")

voice_map = {
    "Vietnamese": "vi-VN-HoaiMyNeural",
    "English": "en-US-JennyNeural",
    "Japanese": "ja-JP-NanamiNeural",
    "Korean": "ko-KR-SunHiNeural",
    "Chinese": "zh-CN-XiaoxiaoNeural",
    "French": "fr-FR-DeniseNeural",
    "German": "de-DE-KatjaNeural",
}


async def create_tts(text, language, output_path, voice):
    selected_voice = ""

    if voice and voice.strip():
        selected_voice = voice.strip()
    else:
        selected_voice = voice_map.get(language, "vi-VN-HoaiMyNeural")

    communicate = edge_tts.Communicate(
        text=text,
        voice=selected_voice
    )

    await communicate.save(output_path)

    return selected_voice


def main():
    try:
        if len(sys.argv) < 4:
            print(json.dumps({
                "success": False,
                "error": "Thiếu tham số text, language hoặc outputPath"
            }, ensure_ascii=False))
            return

        text = sys.argv[1]
        language = sys.argv[2]
        output_path = sys.argv[3]
        voice = sys.argv[4] if len(sys.argv) > 4 else ""

        used_voice = asyncio.run(
            create_tts(text, language, output_path, voice)
        )

        print(json.dumps({
            "success": True,
            "message": "Tạo file âm thanh thành công",
            "outputPath": output_path,
            "voice": used_voice
        }, ensure_ascii=False))

    except Exception as e:
        print(json.dumps({
            "success": False,
            "error": str(e)
        }, ensure_ascii=False))


if __name__ == "__main__":
    main()