import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import api from "../api";
import "../styles/VideoSubtitle.css";

function VideoSubtitle() {
    const videoRef = useRef(null);
    const location = useLocation();

    const [video, setVideo] = useState(null);
    const [videoURL, setVideoURL] = useState("");
    const [language, setLanguage] = useState("English");
    const [mode, setMode] = useState("auto");
    const [subtitleText, setSubtitleText] = useState("");
    const [currentSubtitle, setCurrentSubtitle] = useState("");
    const [loading, setLoading] = useState(false);
    const [languages, setLanguages] = useState([]);

    const getUserId = () => {
        const user = JSON.parse(localStorage.getItem("user") || "{}");

        return (
            user.id ||
            user.user_id ||
            user.data?.id ||
            user.user?.id ||
            null
        );
    };

    const getFileUrl = (filePath) => {
        if (!filePath) return "";

        const normalized = filePath.replace(/\\/g, "/");
        const uploadIndex = normalized.indexOf("/uploads/");

        if (uploadIndex !== -1) {
            return `http://localhost:5000${normalized.substring(uploadIndex)}`;
        }

        return `http://localhost:5000/${normalized.replace(/^\/+/, "")}`;
    };

    const convertSegmentsToText = (subtitleTextValue) => {
        try {
            const segments = JSON.parse(subtitleTextValue);

            if (!Array.isArray(segments)) {
                return subtitleTextValue || "";
            }

            return segments
                .map((item) => {
                    const start = Number(item.start || 0).toFixed(2);
                    const end = Number(item.end || 0).toFixed(2);
                    const text = item.translated || item.original || "";

                    return `${start}-${end}: ${text}`;
                })
                .join("\n");
        } catch {
            return subtitleTextValue || "";
        }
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
                setLanguage(data[0].language_name);
            }
        } catch (error) {
            console.log("LOAD LANGUAGES ERROR:", error);
        }
    };

    useEffect(() => {
        const editData = location.state?.editData;

        if (!editData) return;

        setMode("manual");
        setLanguage(editData.language || "English");

        const oldVideoPath =
            editData.video_path ||
            editData.videoUrl ||
            editData.video_url ||
            editData.export_url ||
            editData.exportUrl ||
            editData.subtitle_file ||
            "";

        if (oldVideoPath) {
            setVideoURL(getFileUrl(oldVideoPath));
        }

        setSubtitleText(convertSegmentsToText(editData.subtitle_text));
        setCurrentSubtitle("");
    }, [location.state]);

    const parseSubtitleText = () => {
        return subtitleText
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line) => {
                const match = line.match(
                    /^(\d+(?:[.,]\d+)?)\s*-\s*(\d+(?:[.,]\d+)?)\s*:\s*(.+)$/
                );

                if (!match) return null;

                return {
                    start: Number(match[1].replace(",", ".")),
                    end: Number(match[2].replace(",", ".")),
                    original: match[3],
                    translated: match[3],
                };
            })
            .filter(Boolean);
    };

    const handleVideoChange = (e) => {
        const file = e.target.files[0];

        if (file) {
            setVideo(file);
            setVideoURL(URL.createObjectURL(file));
            setCurrentSubtitle("");

            if (mode === "manual") {
                setSubtitleText("0-5: ");
            } else {
                setSubtitleText("");
            }
        }
    };

    const handleModeChange = (e) => {
        const selectedMode = e.target.value;

        setMode(selectedMode);
        setCurrentSubtitle("");

        if (selectedMode === "manual" && video) {
            setSubtitleText("0-5: ");
        }

        if (selectedMode === "auto") {
            setSubtitleText("");
        }
    };

    const uploadManualVideo = async () => {
        const formData = new FormData();

        formData.append("video", video);

        const res = await api.post("/subtitle/upload", formData);

        return `http://localhost:5000${res.data.videoUrl}`;
    };

    const handleGenerateSubtitle = async () => {
        if (!video) {
            alert("Vui lòng chọn video");
            return;
        }

        const formData = new FormData();

        formData.append("video", video);
        formData.append("language", language);
        formData.append("userId", getUserId() || "");

        try {
            setLoading(true);
            setSubtitleText("");

            const res = await api.post("/subtitle/generate", formData);

            setVideoURL(`http://localhost:5000${res.data.videoUrl}`);

            const aiSegments = res.data.segments || [];

            if (aiSegments.length === 0) {
                alert("AI chưa tách được câu nói trong video");
                return;
            }

            const mergedText = aiSegments
                .map((item) => {
                    const start = Number(item.start).toFixed(2);
                    const end = Number(item.end).toFixed(2);

                    const original = item.original || "";
                    const translated = item.translated || "";

                    const text = translated || original;

                    return `${start}-${end}: ${text}`;
                })
                .join("\n");

            setSubtitleText(mergedText);
        } catch (error) {
            console.log(error);

            alert(
                error.response?.data?.error ||
                error.response?.data?.message ||
                "Lỗi khi tạo phụ đề"
            );
        } finally {
            setLoading(false);
        }
    };

    const handleTimeUpdate = () => {
        const currentTime = videoRef.current?.currentTime || 0;
        const segments = parseSubtitleText();

        const activeSegment = segments.find(
            (item) =>
                currentTime >= Number(item.start) &&
                currentTime <= Number(item.end)
        );

        setCurrentSubtitle(activeSegment?.translated || "");
    };

    const handleDownloadSubtitle = () => {
        if (!subtitleText.trim()) {
            alert("Chưa có phụ đề để tải");
            return;
        }

        const blob = new Blob([subtitleText], {
            type: "text/plain;charset=utf-8",
        });

        const link = document.createElement("a");

        link.href = URL.createObjectURL(blob);
        link.download = "subtitle.txt";
        link.click();
    };

    const handleExportVideo = async () => {
        if (!subtitleText.trim()) {
            alert("Chưa có phụ đề để xuất");
            return;
        }

        const segments = parseSubtitleText();

        if (segments.length === 0) {
            alert("Phụ đề chưa đúng định dạng. Ví dụ: 0-5: Xin chào");
            return;
        }

        try {
            setLoading(true);

            let finalVideoURL = videoURL;

            if (video && videoURL.startsWith("blob:")) {
                finalVideoURL = await uploadManualVideo();
                setVideoURL(finalVideoURL);
            }

            if (!finalVideoURL) {
                alert("Chưa có video để xuất");
                return;
            }

            const res = await api.post("/subtitle/export", {
                videoUrl: finalVideoURL.replace("http://localhost:5000", ""),
                segments,
                userId: getUserId(),
                language,
            });

            const exportUrl = `http://localhost:5000${res.data.exportUrl}`;

            const link = document.createElement("a");

            link.href = exportUrl;
            link.download = "video-with-subtitle.mp4";

            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.log(error);

            alert(
                error.response?.data?.error ||
                error.response?.data?.message ||
                "Lỗi xuất video có phụ đề"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="sub-page">
            <div className="sub-card">
                <div className="sub-header">
                    <h1>AI tạo phụ đề cho video</h1>

                    <p>
                        Tải video, tạo phụ đề bằng AI hoặc nhập thủ công,
                        chỉnh sửa trong một khung duy nhất rồi xuất video.
                    </p>
                </div>

                <div className="sub-box">
                    <input
                        className="sub-input"
                        type="file"
                        accept="video/*"
                        onChange={handleVideoChange}
                    />

                    <div className="sub-grid">
                        <select
                            className="sub-select"
                            value={mode}
                            onChange={handleModeChange}
                        >
                            <option value="auto">AI tự động</option>
                            <option value="manual">Tạo phụ đề thủ công</option>
                        </select>

                        <select
                            className="sub-select"
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                        >
                            {languages.map((lang) => (
                                <option key={lang.language_code} value={lang.language_name}>
                                    {lang.language_name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {mode === "auto" && (
                        <button
                            className="sub-btn"
                            onClick={handleGenerateSubtitle}
                            disabled={loading}
                        >
                            {loading
                                ? "AI đang tạo phụ đề..."
                                : "Tạo phụ đề tự động"}
                        </button>
                    )}

                    {mode === "manual" && (
                        <div className="manual-note">
                            Nhập phụ đề theo mẫu: <b>0-5: Xin chào</b>
                        </div>
                    )}
                </div>

                {videoURL && (
                    <div className="video-preview">
                        <h3>Video Preview</h3>

                        <div className="video-wrapper">
                            <video
                                ref={videoRef}
                                controls
                                src={videoURL}
                                onTimeUpdate={handleTimeUpdate}
                            />

                            {currentSubtitle && (
                                <div className="subtitle-overlay">
                                    {currentSubtitle}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div className="sub-result">
                    <h3>Chỉnh sửa phụ đề</h3>

                    <p className="sub-hint">
                        Mỗi dòng theo dạng:{" "}
                        <b>giây bắt đầu - giây kết thúc: nội dung</b>
                    </p>

                    <textarea
                        className="subtitle-main-textarea"
                        value={subtitleText}
                        onChange={(e) => setSubtitleText(e.target.value)}
                        placeholder={`Ví dụ:
0-5: Xin chào
6-10: Việt Nam`}
                    />

                    <div className="sub-actions">
                        <button
                            className="sub-action-btn"
                            onClick={handleDownloadSubtitle}
                        >
                            Tải file subtitle
                        </button>

                        <button
                            className="sub-action-btn"
                            onClick={handleExportVideo}
                            disabled={loading}
                        >
                            {loading
                                ? "Đang xuất video..."
                                : "Xuất video có phụ đề"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default VideoSubtitle;