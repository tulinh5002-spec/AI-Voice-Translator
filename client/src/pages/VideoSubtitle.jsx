import { useState } from "react";
import "../styles/VideoSubtitle.css";

function VideoSubtitle() {
    const [video, setVideo] = useState(null);

    const [videoURL, setVideoURL] =
        useState("");

    const [language, setLanguage] =
        useState("English");

    const [subtitle, setSubtitle] =
        useState("");

    const [loading, setLoading] =
        useState(false);

    /* VIDEO */

    const handleVideoChange = (e) => {
        const file = e.target.files[0];

        if (file) {
            setVideo(file);

            setVideoURL(
                URL.createObjectURL(file)
            );
        }
    };

    /* GENERATE SUBTITLE */

    const handleGenerateSubtitle = () => {
        if (!video) {
            alert("Vui lòng chọn video");
            return;
        }

        setLoading(true);

        // DEMO AI

        setTimeout(() => {
            setSubtitle(
                "Hello everyone, welcome to AI Voice Translator."
            );

            setLoading(false);
        }, 1800);
    };

    /* DOWNLOAD SUBTITLE */

    const handleDownloadSubtitle = () => {
        const blob = new Blob([subtitle], {
            type: "text/plain",
        });

        const link =
            document.createElement("a");

        link.href =
            URL.createObjectURL(blob);

        link.download = "subtitle.txt";

        link.click();
    };

    /* EXPORT VIDEO */

    const handleExportVideo = async () => {
        if (!videoURL) {
            alert("Không có video");
            return;
        }

        try {
            const response = await fetch(videoURL);

            const blob = await response.blob();

            const downloadLink =
                document.createElement("a");

            downloadLink.href =
                URL.createObjectURL(blob);

            downloadLink.download =
                "video-subtitle.mp4";

            document.body.appendChild(
                downloadLink
            );

            downloadLink.click();

            document.body.removeChild(
                downloadLink
            );
        } catch (error) {
            alert("Lỗi xuất video");
        }
    };

    return (
        <div className="sub-page">
            <div className="sub-card">
                {/* HEADER */}

                <h1>
                    AI tạo phụ đề cho video
                </h1>

                <p>
                    Upload video và AI sẽ tự
                    động tạo subtitle theo ngôn
                    ngữ bạn chọn.
                </p>

                {/* UPLOAD */}

                <div className="sub-box">
                    <input
                        className="sub-input"
                        type="file"
                        accept="video/*"
                        onChange={handleVideoChange}
                    />

                    <select
                        className="sub-select"
                        value={language}
                        onChange={(e) =>
                            setLanguage(e.target.value)
                        }
                    >
                        <option value="English">
                            Tiếng Anh
                        </option>

                        <option value="Vietnamese">
                            Tiếng Việt
                        </option>

                        <option value="Japanese">
                            Tiếng Nhật
                        </option>

                        <option value="Korean">
                            Tiếng Hàn
                        </option>

                        <option value="Chinese">
                            Tiếng Trung
                        </option>
                    </select>

                    <button
                        className="sub-btn"
                        onClick={
                            handleGenerateSubtitle
                        }
                    >
                        {loading
                            ? "AI đang tạo phụ đề..."
                            : "Tạo phụ đề"}
                    </button>
                </div>

                {/* VIDEO */}

                {videoURL && (
                    <div className="video-preview">
                        <h3 className="video-title">
                            Video Preview
                        </h3>
                        <div className="video-wrapper">
                            <video
                                controls
                                src={videoURL}
                            ></video>

                            {/* SUBTITLE */}

                            {subtitle && (
                                <div className="subtitle-overlay">
                                    {subtitle}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* RESULT */}

                <div className="sub-result">
                    <h3>
                        Subtitle được tạo
                    </h3>

                    <textarea
                        value={subtitle}
                        readOnly
                    />

                    {/* ACTIONS */}

                    <div className="sub-actions">
                        <button
                            className="sub-action-btn"
                            onClick={
                                handleDownloadSubtitle
                            }
                        >
                            Tải file subtitle
                        </button>

                        <button
                            className="sub-action-btn"
                            onClick={handleExportVideo}
                        >
                            Xuất video có phụ đề
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default VideoSubtitle;