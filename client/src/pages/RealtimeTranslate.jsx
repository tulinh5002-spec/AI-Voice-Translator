import { useEffect, useRef, useState } from "react";
import api from "../api";
import "../styles/RealtimeTranslate.css";

function RealtimeTranslate() {
    const [listening, setListening] = useState(false);
    const [transcript, setTranscript] = useState("");
    const [translatedText, setTranslatedText] = useState("");
    const [sourceLanguage, setSourceLanguage] = useState("Vietnamese");
    const [targetLanguage, setTargetLanguage] = useState("English");
    const [loading, setLoading] = useState(false);
    const [languages, setLanguages] = useState([]);

    const recognitionRef = useRef(null);
    const translateTimerRef = useRef(null);

    const speechLanguageMap = {
        English: "en-US",
        Vietnamese: "vi-VN",
        Japanese: "ja-JP",
        Korean: "ko-KR",
        Chinese: "zh-CN",
        French: "fr-FR",
        German: "de-DE",
    };

    useEffect(() => {
        fetchLanguages();
    }, []);

    const fetchLanguages = async () => {
        try {
            const res = await api.get("/languages");
            const data = res.data.languages || [];

            setLanguages(data);

            if (data.length > 0) {
                const vietnamese = data.find(
                    (item) => item.language_name === "Vietnamese"
                );

                const english = data.find(
                    (item) => item.language_name === "English"
                );

                setSourceLanguage(
                    vietnamese?.language_name || data[0].language_name
                );

                setTargetLanguage(
                    english?.language_name ||
                    data[1]?.language_name ||
                    data[0].language_name
                );
            }
        } catch (error) {
            console.log("LOAD LANGUAGES ERROR:", error);
        }
    };

    const handleTranslateRealtime = async (textValue) => {
        if (!textValue.trim()) return;

        try {
            setLoading(true);

            const user = JSON.parse(localStorage.getItem("user"));

            const res = await api.post("/translate", {
                text: textValue,
                sourceLanguage,
                targetLanguage,
                userId: user?.id || null,
                transcriptId: null,
            });

            const translated = res.data.translatedText;

            setTranslatedText(translated);

            try {
                await api.post("/realtime/save", {
                    sourceText: textValue,
                    translatedText: translated,
                    sourceLanguage,
                    targetLanguage,
                    userId: user?.id || null,
                });
            } catch (saveError) {
                console.log("Lỗi lưu realtime DB:", saveError);
            }
        } catch (error) {
            console.log("Lỗi dịch realtime:", error);
        } finally {
            setLoading(false);
        }
    };

    const startListening = () => {
        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            alert("Trình duyệt không hỗ trợ Speech Recognition");
            return;
        }

        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }

        const recognition = new SpeechRecognition();

        recognition.lang = speechLanguageMap[sourceLanguage] || "vi-VN";
        recognition.continuous = true;
        recognition.interimResults = true;

        recognition.onresult = (event) => {
            let speechText = "";

            for (let i = 0; i < event.results.length; i++) {
                speechText += event.results[i][0].transcript + " ";
            }

            speechText = speechText.trim();

            setTranscript(speechText);

            if (!speechText) return;

            if (translateTimerRef.current) {
                clearTimeout(translateTimerRef.current);
            }

            translateTimerRef.current = setTimeout(() => {
                handleTranslateRealtime(speechText);
            }, 800);
        };

        recognition.onerror = (event) => {
            console.log("Speech recognition error:", event.error);
            alert("Lỗi micro hoặc nhận diện giọng nói: " + event.error);
            setListening(false);
        };

        recognition.onend = () => {
            setListening(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
        setListening(true);
    };

    const stopListening = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
            setListening(false);
        }

        if (translateTimerRef.current) {
            clearTimeout(translateTimerRef.current);
        }

        if (transcript.trim()) {
            handleTranslateRealtime(transcript);
        }
    };

    const clearContent = () => {
        setTranscript("");
        setTranslatedText("");

        if (translateTimerRef.current) {
            clearTimeout(translateTimerRef.current);
        }
    };

    const speakTranslation = () => {
        if (!translatedText.trim()) {
            alert("Không có bản dịch");
            return;
        }

        const speech = new SpeechSynthesisUtterance(translatedText);

        speech.lang = speechLanguageMap[targetLanguage] || "en-US";
        speech.rate = 1;

        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(speech);
    };

    return (
        <div className="rt-page">
            <div className="rt-card">
                <h1>Dịch giọng nói thời gian thực</h1>

                <p>
                    Nhận diện giọng nói từ microphone và dịch trực tiếp.
                </p>

                <div className="rt-setting">
                    <select
                        value={sourceLanguage}
                        onChange={(e) =>
                            setSourceLanguage(e.target.value)
                        }
                    >
                        {languages.map((lang) => (
                            <option
                                key={lang.language_code}
                                value={lang.language_name}
                            >
                                {lang.language_name}
                            </option>
                        ))}
                    </select>

                    <select
                        value={targetLanguage}
                        onChange={(e) =>
                            setTargetLanguage(e.target.value)
                        }
                    >
                        {languages.map((lang) => (
                            <option
                                key={lang.language_code}
                                value={lang.language_name}
                            >
                                {lang.language_name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="rt-control">
                    <div
                        className={
                            listening
                                ? "rt-circle active"
                                : "rt-circle"
                        }
                    >
                        <button
                            className="rt-btn"
                            onClick={
                                listening
                                    ? stopListening
                                    : startListening
                            }
                        >
                            {listening ? "■" : "🎙️"}
                        </button>
                    </div>

                    <h3>
                        {listening
                            ? "Đang nghe..."
                            : loading
                                ? "Đang dịch..."
                                : "Nhấn để bắt đầu"}
                    </h3>

                    <button
                        className="rt-clear-btn"
                        onClick={clearContent}
                    >
                        Xóa nội dung
                    </button>
                </div>

                <div className="rt-grid">
                    <div className="rt-result">
                        <h3>Transcript realtime</h3>

                        <textarea value={transcript} readOnly />
                    </div>

                    <div className="rt-result">
                        <h3>Bản dịch realtime</h3>

                        <textarea value={translatedText} readOnly />

                        <button
                            className="rt-speak-btn"
                            onClick={speakTranslation}
                        >
                            Đọc bản dịch
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default RealtimeTranslate;