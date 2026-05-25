import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import "../styles/HistoryManagement.css";

function HistoryManagement() {
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState("translations");
    const [loading, setLoading] = useState(false);

    const [translations, setTranslations] = useState([]);
    const [files, setFiles] = useState([]);
    const [audios, setAudios] = useState([]);
    const [videos, setVideos] = useState([]);

    const [expandedCell, setExpandedCell] = useState(null);

    const tabs = [
        { key: "translations", label: "Lịch sử dịch" },
        { key: "files", label: "File đã upload" },
        { key: "audios", label: "Audio đã tạo" },
        { key: "videos", label: "Video đã xử lý" },
    ];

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

    const isVideoFile = (filePath) => {
        if (!filePath) return false;

        return /\.(mp4|webm|ogg|mov|mkv)$/i.test(filePath);
    };

    const getVideoPath = (item) => {
        return (
            item.video_path ||
            item.videoUrl ||
            item.video_url ||
            item.export_url ||
            item.exportUrl ||
            item.subtitle_file ||
            ""
        );
    };

    const handleEditVideo = (item) => {
        navigate("/video-subtitle", {
            state: {
                editData: item,
            },
        });
    };

    const handleDeleteVideo = async (id) => {
        const confirmDelete = window.confirm(
            "Bạn có chắc muốn xóa video này khỏi lịch sử không?"
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/history/subtitle/${id}`);

            setVideos((prev) =>
                prev.filter((item) => item.id !== id)
            );
        } catch (error) {
            console.log(error);

            alert(
                error.response?.data?.message ||
                "Xóa video thất bại"
            );
        }
    };

    const fetchHistory = async () => {
        try {
            setLoading(true);

            const userId = getUserId();

            if (!userId) {
                console.log(
                    "USER LOCALSTORAGE:",
                    localStorage.getItem("user")
                );

                alert("Không tìm thấy user. Vui lòng đăng nhập lại.");
                return;
            }

            const res = await api.get(`/history/${userId}`);

            setTranslations(res.data.translations || []);
            setFiles(res.data.files || []);
            setAudios(res.data.audios || []);
            setVideos(res.data.videos || []);
        } catch (error) {
            console.log(error);

            alert(
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Lỗi tải lịch sử"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, []);

    return (
        <div className="history-page">
            <div className="history-card">
                <h1>Quản lý lịch sử</h1>

                <p>
                    Xem lại lịch sử dịch, file đã upload,
                    audio đã tạo và video đã xử lý.
                </p>

                <div className="history-tabs">
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            className={
                                activeTab === tab.key
                                    ? "history-tab active"
                                    : "history-tab"
                            }
                            onClick={() => setActiveTab(tab.key)}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {loading && (
                    <div className="history-loading">
                        Đang tải dữ liệu...
                    </div>
                )}

                {!loading && activeTab === "translations" && (
                    <div className="history-section">
                        <h3>Lịch sử dịch</h3>

                        {translations.length === 0 ? (
                            <p className="empty-history">
                                Chưa có lịch sử dịch
                            </p>
                        ) : (
                            <table className="history-table">
                                <thead>
                                    <tr>
                                        <th>Văn bản gốc</th>
                                        <th>Bản dịch</th>
                                        <th>Ngôn ngữ nguồn</th>
                                        <th>Ngôn ngữ đích</th>
                                        <th>Thời gian</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {translations.map((item) => (
                                        <tr key={item.id}>
                                            <td>
                                                <div
                                                    className={
                                                        expandedCell ===
                                                            `source-${item.id}`
                                                            ? "history-text expanded"
                                                            : "history-text"
                                                    }
                                                    onDoubleClick={() =>
                                                        setExpandedCell(
                                                            expandedCell ===
                                                                `source-${item.id}`
                                                                ? null
                                                                : `source-${item.id}`
                                                        )
                                                    }
                                                >
                                                    {item.source_text}
                                                </div>
                                            </td>

                                            <td>
                                                <div
                                                    className={
                                                        expandedCell ===
                                                            `translated-${item.id}`
                                                            ? "history-text expanded"
                                                            : "history-text"
                                                    }
                                                    onDoubleClick={() =>
                                                        setExpandedCell(
                                                            expandedCell ===
                                                                `translated-${item.id}`
                                                                ? null
                                                                : `translated-${item.id}`
                                                        )
                                                    }
                                                >
                                                    {item.translated_text}
                                                </div>
                                            </td>

                                            <td>{item.source_language}</td>
                                            <td>{item.target_language}</td>
                                            <td>{item.created_at}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}

                {!loading && activeTab === "files" && (
                    <div className="history-section">
                        <h3>File đã upload</h3>

                        {files.length === 0 ? (
                            <p className="empty-history">
                                Chưa có file upload
                            </p>
                        ) : (
                            <table className="history-table">
                                <thead>
                                    <tr>
                                        <th>Tên file</th>
                                        <th>Loại file</th>
                                        <th>Xem file</th>
                                        <th>Thời gian</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {files.map((item) => (
                                        <tr key={item.id}>
                                            <td>{item.file_name}</td>
                                            <td>{item.file_type}</td>
                                            <td>
                                                {item.file_path ? (
                                                    <a
                                                        href={getFileUrl(
                                                            item.file_path
                                                        )}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                    >
                                                        Xem file
                                                    </a>
                                                ) : (
                                                    "Không có"
                                                )}
                                            </td>
                                            <td>{item.created_at}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}

                {!loading && activeTab === "audios" && (
                    <div className="history-section">
                        <h3>Audio đã tạo</h3>

                        {audios.length === 0 ? (
                            <p className="empty-history">
                                Chưa có audio
                            </p>
                        ) : (
                            <div className="history-list">
                                {audios.map((item) => (
                                    <div
                                        className="history-item"
                                        key={item.id}
                                    >
                                        <h4>{item.language}</h4>

                                        <p>{item.text_content}</p>

                                        {item.audio_path && (
                                            <audio
                                                controls
                                                src={getFileUrl(
                                                    item.audio_path
                                                )}
                                            />
                                        )}

                                        <span>{item.created_at}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {!loading && activeTab === "videos" && (
                    <div className="history-section">
                        <h3>Video đã xử lý</h3>

                        {videos.length === 0 ? (
                            <p className="empty-history">
                                Chưa có video xử lý
                            </p>
                        ) : (
                            <div className="history-list">
                                {videos.map((item) => {
                                    const videoPath = getVideoPath(item);
                                    const videoUrl = getFileUrl(videoPath);

                                    return (
                                        <div
                                            className="history-item"
                                            key={item.id}
                                        >
                                            <h4>{item.language}</h4>

                                            {videoPath &&
                                                isVideoFile(videoPath) ? (
                                                <video
                                                    className="history-video"
                                                    controls
                                                    src={videoUrl}
                                                />
                                            ) : (
                                                <p className="empty-history">
                                                    Chưa có file video để hiển thị
                                                </p>
                                            )}

                                            <div className="history-video-actions">
                                                <button
                                                    className="edit-btn"
                                                    onClick={() =>
                                                        handleEditVideo(item)
                                                    }
                                                >
                                                    Chỉnh sửa
                                                </button>

                                                {videoPath && (
                                                    <a
                                                        href={videoUrl}
                                                        download
                                                        className="download-btn"
                                                    >
                                                        Tải video
                                                    </a>
                                                )}

                                                <button
                                                    className="delete-btn"
                                                    onClick={() =>
                                                        handleDeleteVideo(
                                                            item.id
                                                        )
                                                    }
                                                >
                                                    Xóa
                                                </button>
                                            </div>

                                            {item.subtitle_text && (
                                                <div
                                                    className={
                                                        expandedCell ===
                                                            `subtitle-${item.id}`
                                                            ? "history-text expanded"
                                                            : "history-text"
                                                    }
                                                    onDoubleClick={() =>
                                                        setExpandedCell(
                                                            expandedCell ===
                                                                `subtitle-${item.id}`
                                                                ? null
                                                                : `subtitle-${item.id}`
                                                        )
                                                    }
                                                >
                                                    {item.subtitle_text}
                                                </div>
                                            )}

                                            <span>{item.created_at}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default HistoryManagement;