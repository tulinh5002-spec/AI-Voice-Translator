import { useEffect, useState } from "react";
import api from "../api";
import "../styles/Translate.css";

function Translate() {
    const [text, setText] = useState("");
    const [sourceLanguage, setSourceLanguage] = useState("Vietnamese");
    const [targetLanguage, setTargetLanguage] = useState("English");
    const [translatedText, setTranslatedText] = useState("");
    const [loading, setLoading] = useState(false);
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
                setSourceLanguage(data[0].language_name);
                setTargetLanguage(data[1]?.language_name || data[0].language_name);
            }
        } catch (error) {
            console.log("LOAD LANGUAGES ERROR:", error);
        }
    };

    const handleTranslate = async () => {
        if (!text.trim()) {
            alert("Vui lòng nhập văn bản cần dịch");
            return;
        }

        try {
            setLoading(true);

            const user = JSON.parse(localStorage.getItem("user"));

            const res = await api.post("/translate", {
                text,
                sourceLanguage,
                targetLanguage,
                userId: user?.id || null,
                transcriptId: null,
            });

            setTranslatedText(res.data.translatedText);
        } catch (error) {
            console.log(error);
            alert(error.response?.data?.message || "Lỗi khi dịch văn bản");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="trans-page">
            <div className="trans-card">
                <h1>Dịch đa ngôn ngữ</h1>
                <p>Dịch văn bản sang ngôn ngữ tùy chọn và lưu lịch sử vào database.</p>

                <div className="trans-grid">
                    <div className="trans-box">
                        <h3>Văn bản gốc</h3>

                        <textarea
                            className="trans-textarea"
                            placeholder="Nhập văn bản cần dịch..."
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                        />

                        <select
                            className="trans-select"
                            value={sourceLanguage}
                            onChange={(e) => setSourceLanguage(e.target.value)}
                        >
                            {languages.map((lang) => (
                                <option key={lang.language_code} value={lang.language_name}>
                                    {lang.language_name}
                                </option>
                            ))}
                        </select>

                        <select
                            className="trans-select"
                            value={targetLanguage}
                            onChange={(e) => setTargetLanguage(e.target.value)}
                        >
                            {languages.map((lang) => (
                                <option key={lang.language_code} value={lang.language_name}>
                                    {lang.language_name}
                                </option>
                            ))}
                        </select>

                        <button className="trans-btn" onClick={handleTranslate}>
                            {loading ? "Đang dịch..." : "Dịch văn bản"}
                        </button>
                    </div>

                    <div className="trans-box">
                        <h3>Bản dịch</h3>
                        <textarea className="trans-textarea" value={translatedText} readOnly />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Translate;