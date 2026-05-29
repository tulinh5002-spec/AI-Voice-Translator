import { useEffect, useState } from "react";
import api from "../api";
import "../styles/SpeechToText.css";

function SpeechToText() {
    const [file, setFile] = useState(null);
    const [transcript, setTranscript] = useState("");
    const [translatedText, setTranslatedText] = useState("");
    const [targetLanguage, setTargetLanguage] = useState("English");
    const [transcriptId, setTranscriptId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [translating, setTranslating] = useState(false);
    const [languages, setLanguages] = useState([]);

    useEffect(() => {
        fetchLanguages();
    }, []);

    const fetchLanguages = async () => {
        try {
            const res = await api.get("/languages");
            const data = res.data.languages || [];

            setLanguages(data);

            if (data.length > 0) {
                setTargetLanguage(data[0].language_name);
            }
        } catch (error) {
            console.log("LOAD LANGUAGES ERROR:", error);
        }
    };

    const handleUpload = async () => {
        if (!file) {
            alert("Vui lòng chọn file audio hoặc video");
            return;
        }

        const user = JSON.parse(localStorage.getItem("user"));

        const formData = new FormData();
        formData.append("file", file);
        formData.append("userId", user?.id || "");

        try {
            setLoading(true);
            setTranslatedText("");
            setTranscriptId(null);

            const res = await api.post("/speech/upload", formData);

            setTranscript(res.data.transcript);
            setTranscriptId(res.data.transcriptId);
        } catch (error) {
            console.log(error);
            alert(error.response?.data?.message || "Lỗi khi chuyển giọng nói thành văn bản");
        } finally {
            setLoading(false);
        }
    };

    const handleTranslate = async () => {
        if (!transcript.trim()) {
            alert("Chưa có transcript để dịch");
            return;
        }

        try {
            setTranslating(true);

            const user = JSON.parse(localStorage.getItem("user"));

            const res = await api.post("/translate", {
                text: transcript,
                sourceLanguage: "Vietnamese",
                targetLanguage,
                userId: user?.id || null,
                transcriptId: transcriptId || null,
            });

            setTranslatedText(res.data.translatedText);
        } catch (error) {
            console.log(error);
            alert(error.response?.data?.message || "Lỗi khi dịch transcript");
        } finally {
            setTranslating(false);
        }
    };

    return (
        <div className="stt-page">
            <div className="stt-card">
                <h1>Chuyển giọng nói thành văn bản</h1>
                <p>Upload audio hoặc video để hệ thống tạo transcript.</p>

                <div className="stt-box">
                    <input
                        className="stt-input"
                        type="file"
                        accept="audio/*,video/*"
                        onChange={(e) => setFile(e.target.files[0])}
                    />

                    <button className="stt-btn" onClick={handleUpload}>
                        {loading ? "Đang xử lý..." : "Bắt đầu xử lý"}
                    </button>
                </div>

                <div className="stt-result">
                    <h3>Transcript</h3>

                    <textarea className="stt-textarea" value={transcript} readOnly />

                    <div className="stt-translate-row">
                        <select
                            className="stt-select"
                            value={targetLanguage}
                            onChange={(e) => setTargetLanguage(e.target.value)}
                        >
                            {languages.map((lang) => (
                                <option key={lang.language_code} value={lang.language_name}>
                                    {lang.language_name}
                                </option>
                            ))}
                        </select>

                        <button className="stt-small-btn" onClick={handleTranslate}>
                            {translating ? "Đang dịch..." : "Dịch"}
                        </button>
                    </div>

                    <h3>Bản dịch</h3>

                    <textarea className="stt-textarea" value={translatedText} readOnly />
                </div>
            </div>
        </div>
    );
}

export default SpeechToText;