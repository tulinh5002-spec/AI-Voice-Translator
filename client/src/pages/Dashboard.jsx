import { useNavigate } from "react-router-dom";
import "../styles/Dashboard.css";

function Dashboard() {
    const navigate = useNavigate();

    return (
        <div className="dash-page">
            <div className="dash-header">
                <h1>Dashboard</h1>

                <p>
                    Quản lý các chức năng AI Voice Translator.
                </p>
            </div>

            <div className="dash-grid">

                {/* Speech To Text */}

                <div
                    className="dash-card"
                    onClick={() =>
                        navigate("/speech-to-text")
                    }
                >
                    <span>🎙️</span>

                    <h3>Speech to Text</h3>

                    <p>
                        Chuyển giọng nói hoặc video
                        thành văn bản.
                    </p>

                </div>

                {/* Translate */}

                <div
                    className="dash-card"
                    onClick={() =>
                        navigate("/translate")
                    }
                >
                    <span>🌍</span>

                    <h3>Translate</h3>

                    <p>
                        Dịch văn bản sang nhiều
                        ngôn ngữ khác nhau.
                    </p>

                </div>

                {/* Text To Speech */}

                <div
                    className="dash-card"
                    onClick={() =>
                        navigate("/text-to-speech")
                    }
                >
                    <span>🔊</span>

                    <h3>Text to Speech</h3>

                    <p>
                        Chuyển văn bản thành file
                        giọng nói tự động.
                    </p>

                </div>

                {/* Realtime */}

                <div
                    className="dash-card"
                    onClick={() =>
                        navigate(
                            "/realtime-translate"
                        )
                    }
                >
                    <span>⚡</span>

                    <h3>
                        Realtime Translate
                    </h3>

                    <p>
                        Dịch giọng nói trực tiếp
                        theo thời gian thực.
                    </p>

                </div>

                {/* Subtitle */}

                <div
                    className="dash-card"
                    onClick={() =>
                        navigate(
                            "/video-subtitle"
                        )
                    }
                >
                    <span>🎬</span>

                    <h3>AI Subtitle</h3>

                    <p>
                        Tạo phụ đề tự động cho
                        video bằng AI.
                    </p>

                </div>

            </div>
        </div>
    );
}

export default Dashboard;