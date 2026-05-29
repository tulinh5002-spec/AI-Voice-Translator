import { useEffect, useState } from "react";
import api from "../api";

import "../styles/AdminFiles.css";

function AdminFiles() {
    const [files, setFiles] = useState([]);
    const [search, setSearch] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [type, setType] = useState("");
    const [loading, setLoading] = useState(false);

    const fetchFiles = async () => {
        try {
            setLoading(true);

            const res = await api.get(`/admin/files?type=${type}`);

            setFiles(res.data.files || []);
        } catch (error) {
            console.log(error);

            alert(
                error.response?.data?.message ||
                "Lỗi tải danh sách file"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFiles();
    }, [type]);

    const filteredFiles = files.filter((file) => {
        const fileName = file.file_name || "";
        const email = file.email || "";
        const fullName = file.full_name || "";

        const keyword = search.toLowerCase();

        const matchSearch =
            fileName.toLowerCase().includes(keyword) ||
            email.toLowerCase().includes(keyword) ||
            fullName.toLowerCase().includes(keyword);

        const createdAt = file.created_at
            ? new Date(file.created_at)
            : null;

        if (!createdAt) return matchSearch;

        const startDate = fromDate
            ? new Date(`${fromDate}T00:00:00`)
            : null;

        const endDate = toDate
            ? new Date(`${toDate}T23:59:59`)
            : null;

        const matchFrom =
            !startDate || createdAt >= startDate;

        const matchTo =
            !endDate || createdAt <= endDate;

        return matchSearch && matchFrom && matchTo;
    });

    const handleResetFilter = () => {
        setSearch("");
        setFromDate("");
        setToDate("");
    };

    const handleDeleteFile = async (id) => {
        const confirmDelete = window.confirm(
            "Bạn có chắc muốn xóa file này không?"
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/admin/files/${id}`);
            fetchFiles();
        } catch (error) {
            console.log(error);

            alert(
                error.response?.data?.message ||
                "Lỗi xóa file"
            );
        }
    };

    const getViewUrl = (id) => {
        return `http://localhost:5000/api/admin/files/${id}/view`;
    };

    const getDownloadUrl = (id) => {
        return `http://localhost:5000/api/admin/files/${id}/download`;
    };

    const getFileTypeLabel = (fileType) => {
        if (!fileType) return "Khác";

        const lowerType = fileType.toLowerCase();

        if (lowerType.includes("video")) return "Video";
        if (lowerType.includes("audio")) return "Audio";

        if (
            lowerType.includes("subtitle") ||
            lowerType.includes("srt") ||
            lowerType.includes("vtt") ||
            lowerType.includes("text")
        ) {
            return "Subtitle";
        }

        return "Khác";
    };

    const getFileTypeClass = (fileType) => {
        if (!fileType) return "other";

        const lowerType = fileType.toLowerCase();

        if (lowerType.includes("video")) return "video";
        if (lowerType.includes("audio")) return "audio";

        if (
            lowerType.includes("subtitle") ||
            lowerType.includes("srt") ||
            lowerType.includes("vtt") ||
            lowerType.includes("text")
        ) {
            return "subtitle";
        }

        return "other";
    };

    return (
        <main className="admin-page">
            <div className="admin-files-header">
                <div>
                    <h1>Quản lý file upload</h1>

                    <p>
                        Xem, tải xuống và xóa các file
                        audio, video trong hệ thống.
                    </p>
                </div>


            </div>

            <div className="admin-file-filter">
                <button
                    className={type === "" ? "active" : ""}
                    onClick={() => setType("")}
                >
                    Tất cả
                </button>

                <button
                    className={type === "audio" ? "active" : ""}
                    onClick={() => setType("audio")}
                >
                    Audio
                </button>

                <button
                    className={type === "video" ? "active" : ""}
                    onClick={() => setType("video")}
                >
                    Video
                </button>
            </div>

            <div className="admin-files-card">
                <div className="admin-files-card-title">
                    <h2>Danh sách file</h2>

                    <span>
                        {filteredFiles.length} file
                    </span>
                </div>

                <div className="af-filter">
                    <input
                        type="text"
                        placeholder="Tìm tên file, user hoặc email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="af-search"
                    />

                    <input
                        type="date"
                        value={fromDate}
                        onChange={(e) => setFromDate(e.target.value)}
                        className="af-date"
                    />

                    <input
                        type="date"
                        value={toDate}
                        onChange={(e) => setToDate(e.target.value)}
                        className="af-date"
                    />

                    <button
                        className="af-reset-btn"
                        onClick={handleResetFilter}
                    >
                        Xóa lọc
                    </button>
                </div>

                {loading ? (
                    <div className="admin-files-empty">
                        Đang tải danh sách file...
                    </div>
                ) : filteredFiles.length === 0 ? (
                    <div className="admin-files-empty">
                        Chưa có file nào.
                    </div>
                ) : (
                    <div className="admin-files-table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Tên file</th>
                                    <th>Loại</th>
                                    <th>User</th>
                                    <th>Ngày upload</th>
                                    <th>Hành động</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredFiles.map((file) => (
                                    <tr key={file.id}>
                                        <td>{file.id}</td>

                                        <td>
                                            <div className="file-name-box">
                                                {file.file_name}
                                            </div>
                                        </td>

                                        <td>
                                            <span
                                                className={`file-type ${getFileTypeClass(
                                                    file.file_type
                                                )}`}
                                            >
                                                {getFileTypeLabel(
                                                    file.file_type
                                                )}
                                            </span>
                                        </td>

                                        <td>
                                            <b>
                                                {file.full_name ||
                                                    "Ẩn danh"}
                                            </b>

                                            <br />

                                            <small>
                                                {file.email ||
                                                    "Không có email"}
                                            </small>
                                        </td>

                                        <td>
                                            {file.created_at
                                                ? new Date(
                                                    file.created_at
                                                ).toLocaleString(
                                                    "vi-VN"
                                                )
                                                : "Không có"}
                                        </td>

                                        <td>
                                            <a
                                                className="view-file-btn"
                                                href={getViewUrl(file.id)}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                Xem
                                            </a>

                                            <a
                                                className="download-file-btn"
                                                href={getDownloadUrl(
                                                    file.id
                                                )}
                                            >
                                                Tải xuống
                                            </a>

                                            <button
                                                className="delete-file-btn"
                                                onClick={() =>
                                                    handleDeleteFile(
                                                        file.id
                                                    )
                                                }
                                            >
                                                Xóa
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </main>
    );
}

export default AdminFiles;