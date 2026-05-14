import { useState } from "react";
import { FaMicrophone, FaStop } from "react-icons/fa";
import "../styles/RealtimeTranslate.css";

function RealtimeTranslate() {
    const [isRecording, setIsRecording] = useState(false);
    const [sourceLanguage, setSourceLanguage] = useState("Vietnamese");
    const [targetLanguage, setTargetLanguage] = useState("English");
    const [transcript, setTranscript] = useState("");
    const [translated, setTranslated] = useState("");

    const handleStart = () => {
        setIsRecording(true);

        setTranscript("Xin chào, đây là nội dung giọng nói được nhận diện realtime.");
        setTranslated("Hello, this is the recognized realtime speech content.");
    };

    const handleStop = () => {
        setIsRecording(false);
    };

    return (
        <div className="rt-page">
            <div className="rt-card">
                <h1>Dịch giọng nói thời gian thực</h1>
                <p>Nhận diện giọng nói từ microphone và dịch trực tiếp.</p>

                <div className="rt-setting">
                    <select
                        value={sourceLanguage}
                        onChange={(e) => setSourceLanguage(e.target.value)}
                    >
                        <option value="Vietnamese">Tiếng Việt</option>
                        <option value="English">Tiếng Anh</option>
                        <option value="Japanese">Tiếng Nhật</option>
                        <option value="Korean">Tiếng Hàn</option>
                    </select>

                    <select
                        value={targetLanguage}
                        onChange={(e) => setTargetLanguage(e.target.value)}
                    >
                        <option value="English">Tiếng Anh</option>
                        <option value="Vietnamese">Tiếng Việt</option>
                        <option value="Japanese">Tiếng Nhật</option>
                        <option value="Korean">Tiếng Hàn</option>
                    </select>
                </div>

                <div className="rt-control">
                    <div className={isRecording ? "rt-circle active" : "rt-circle"}>
                        <button
                            className="rt-btn"
                            onClick={isRecording ? handleStop : handleStart}
                        >
                            {isRecording ? <FaStop /> : <FaMicrophone />}
                        </button>
                    </div>

                    <h3>{isRecording ? "Đang ghi âm..." : "Nhấn để bắt đầu"}</h3>
                </div>

                <div className="rt-grid">
                    <div className="rt-result">
                        <h3>Transcript realtime</h3>
                        <textarea value={transcript} readOnly />
                    </div>

                    <div className="rt-result">
                        <h3>Bản dịch realtime</h3>
                        <textarea value={translated} readOnly />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default RealtimeTranslate;