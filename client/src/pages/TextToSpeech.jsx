import { useEffect, useState } from "react";
import api from "../api";
import "../styles/TextToSpeech.css";

function TextToSpeech() {
    const voiceOptions = {
        Vietnamese: [
            { value: "vi-VN-HoaiMyNeural", label: "Nữ " },
            { value: "vi-VN-NamMinhNeural", label: "Nam" },
        ],
        English: [
            { value: "en-US-JennyNeural", label: "Nữ" },
            { value: "en-US-GuyNeural", label: "Nam" },
        ],
        Japanese: [
            { value: "ja-JP-NanamiNeural", label: "Nữ" },
            { value: "ja-JP-KeitaNeural", label: "Nam" },
        ],
        Korean: [
            { value: "ko-KR-SunHiNeural", label: "Nữ" },
            { value: "ko-KR-InJoonNeural", label: "Nam" },
        ],
        Chinese: [
            { value: "zh-CN-XiaoxiaoNeural", label: "Nữ" },
            { value: "zh-CN-YunxiNeural", label: "Nam" },
        ],
        French: [
            { value: "fr-FR-DeniseNeural", label: "Nữ" },
            { value: "fr-FR-HenriNeural", label: "Nam" },
        ],
    };

    const [text, setText] = useState("");
    const [language, setLanguage] = useState("Vietnamese");
    const [voice, setVoice] = useState("vi-VN-HoaiMyNeural");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [audioUrl, setAudioUrl] = useState("");
    const [languages, setLanguages] = useState([]);
    useEffect(() => {
        fetchVoiceLanguages();
    }, []);

    const fetchVoiceLanguages = async () => {
        try {
            const res = await api.get("/languages/voice");
            const data = res.data.languages || [];

            setLanguages(data);

            if (data.length > 0) {
                const firstLang = data[0].language_name;
                setLanguage(firstLang);

                if (voiceOptions[firstLang]) {
                    setVoice(voiceOptions[firstLang][0].value);
                }
            }
        } catch (error) {
            console.log("LOAD VOICE LANGUAGES ERROR:", error);
        }
    };
    const handleCreateAudio = async () => {
        if (!text.trim()) {
            alert("Vui lòng nhập văn bản");
            return;
        }

        try {
            setLoading(true);
            setMessage("");
            setAudioUrl("");

            const user = JSON.parse(localStorage.getItem("user"));

            const res = await api.post("/tts", {
                text,
                language,
                voice,
                userId: user?.id || null,
            });

            setMessage(res.data.message);
            setAudioUrl(`http://localhost:5000${res.data.audioUrl}`);
        } catch (error) {
            console.log(error);

            alert(
                error.response?.data?.error ||
                error.response?.data?.message ||
                "Lỗi khi tạo giọng nói"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="tts-page">
            <div className="tts-card">
                <h1>Chuyển văn bản thành giọng nói</h1>

                <p>
                    Nhập văn bản, chọn ngôn ngữ, chọn giọng đọc và hệ thống sẽ
                    dịch rồi tạo file âm thanh.
                </p>

                <div className="tts-box">
                    <textarea
                        className="tts-textarea"
                        placeholder="Nhập văn bản..."
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                    />

                    <select
                        className="tts-select"
                        value={language}
                        onChange={(e) => {
                            const selectedLanguage = e.target.value;

                            setLanguage(selectedLanguage);

                            if (voiceOptions[selectedLanguage]) {
                                setVoice(voiceOptions[selectedLanguage][0].value);
                            }
                        }}
                    >
                        {languages.map((lang) => (
                            <option key={lang.language_code} value={lang.language_name}>
                                {lang.language_name}
                            </option>
                        ))}
                    </select>

                    <select
                        className="tts-select"
                        value={voice}
                        onChange={(e) => setVoice(e.target.value)}
                    >
                        {(voiceOptions[language] || []).map((item) => (
                            <option key={item.value} value={item.value}>
                                {item.label}
                            </option>
                        ))}
                    </select>
                    <button
                        className="tts-btn"
                        onClick={handleCreateAudio}
                        disabled={loading}
                    >
                        {loading
                            ? "Đang tạo file âm thanh..."
                            : "Tạo file âm thanh"}
                    </button>

                    {audioUrl && (
                        <div className="tts-audio-box">
                            <audio controls src={audioUrl}></audio>

                            <a
                                className="tts-download-link"
                                href={audioUrl}
                                download="tts-audio.mp3"
                            >
                                Tải file âm thanh
                            </a>
                        </div>
                    )}

                    {message && (
                        <p className="tts-message">
                            {message}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default TextToSpeech;