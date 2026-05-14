import { useState } from "react";
import api from "../api";
import "../styles/TextToSpeech.css";

function TextToSpeech() {
    const [text, setText] = useState("");
    const [language, setLanguage] = useState("Vietnamese");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [audioUrl, setAudioUrl] = useState("");

    const languageCode = {
        Vietnamese: "vi-VN",
        English: "en-US",
        Japanese: "ja-JP",
        Korean: "ko-KR",
        Chinese: "zh-CN",
        French: "fr-FR",
    };

    const handleSpeak = () => {
        if (!text.trim()) {
            alert("Vui lòng nhập văn bản");
            return;
        }

        const speech = new SpeechSynthesisUtterance(text);

        speech.lang = languageCode[language] || "vi-VN";
        speech.rate = 1;
        speech.pitch = 1;

        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(speech);
    };

    const handleStop = () => {
        window.speechSynthesis.cancel();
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
                userId: user?.id || null,
            });

            setMessage(res.data.message);
            setAudioUrl(`http://localhost:5000${res.data.audioUrl}`);
        } catch (error) {
            console.log(error);

            alert(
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
                    Nhập văn bản, chọn ngôn ngữ và hệ thống sẽ tạo file âm thanh.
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
                        onChange={(e) => setLanguage(e.target.value)}
                    >
                        <option value="Vietnamese">Tiếng Việt</option>
                        <option value="English">Tiếng Anh</option>
                        <option value="Japanese">Tiếng Nhật</option>
                        <option value="Korean">Tiếng Hàn</option>
                        <option value="Chinese">Tiếng Trung</option>
                        <option value="French">Tiếng Pháp</option>
                    </select>

                    <button
                        className="tts-btn"
                        onClick={handleCreateAudio}
                    >
                        {loading
                            ? "Đang tạo file âm thanh..."
                            : "Tạo file âm thanh"}
                    </button>

                    <button
                        className="tts-stop-btn"
                        onClick={handleStop}
                    >
                        Dừng đọc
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