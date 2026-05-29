import { useEffect, useState } from "react";
import api from "../api";
import "../styles/AdminMeetingSubtitles.css";

function AdminMeetingSubtitles() {
    const [subtitles, setSubtitles] = useState([]);
    const [search, setSearch] = useState("");

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const res = await api.get("/admin-meetings/meeting-subtitles");
            setSubtitles(res.data.subtitles || []);
        } catch (error) {
            console.log(error);
            alert("Lỗi tải dữ liệu dịch cuộc họp");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Bạn có chắc muốn xóa nội dung này?")) {
            return;
        }

        try {
            await api.delete(`/admin-meetings/meeting-subtitles/${id}`);
            fetchData();
        } catch (error) {
            alert("Lỗi xóa nội dung");
        }
    };

    const filtered = subtitles.filter((item) => {
        const keyword = search.toLowerCase();

        return (
            item.name?.toLowerCase().includes(keyword) ||
            item.email?.toLowerCase().includes(keyword) ||
            item.meeting_title?.toLowerCase().includes(keyword) ||
            item.original_text?.toLowerCase().includes(keyword) ||
            item.translated_text?.toLowerCase().includes(keyword)
        );
    });

    return (
        <div className="admin-meeting-page">
            <div className="admin-meeting-header">
                <div>
                    <h1>Quản lý dịch cuộc họp</h1>
                    <p>
                        Theo dõi nội dung phụ đề đã dịch từ Google Meet của
                        người dùng.
                    </p>
                </div>


            </div>

            <div className="meeting-stats-grid">
                <div className="meeting-stat-card">
                    <span>Tổng bản ghi</span>
                    <b>{subtitles.length}</b>
                </div>

                <div className="meeting-stat-card">
                    <span>Tổng người dùng</span>
                    <b>
                        {
                            new Set(
                                subtitles
                                    .map((item) => item.user_id)
                                    .filter(Boolean)
                            ).size
                        }
                    </b>
                </div>

                <div className="meeting-stat-card">
                    <span>Cuộc họp</span>
                    <b>
                        {
                            new Set(
                                subtitles
                                    .map((item) => item.meeting_title)
                                    .filter(Boolean)
                            ).size
                        }
                    </b>
                </div>
            </div>

            <div className="meeting-filter-card">
                <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Tìm theo tên, email, nội dung..."
                />
            </div>

            <div className="meeting-table-card">
                <table className="meeting-table">
                    <thead>
                        <tr>
                            <th>Thời gian</th>
                            <th>Người dùng</th>
                            <th>Email</th>
                            <th>Cuộc họp</th>
                            <th>Câu gốc</th>
                            <th>Bản dịch</th>
                            <th>Hành động</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filtered.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="empty-meeting">
                                    Chưa có dữ liệu
                                </td>
                            </tr>
                        ) : (
                            filtered.map((item) => (
                                <tr key={item.id}>
                                    <td>
                                        {new Date(
                                            item.created_at
                                        ).toLocaleString("vi-VN")}
                                    </td>

                                    <td>{item.full_name || "Không rõ"}</td>
                                    <td>{item.email || "Không có"}</td>
                                    <td>{item.meeting_title}</td>

                                    <td className="meeting-text">
                                        {item.original_text}
                                    </td>

                                    <td className="meeting-text translated">
                                        {item.translated_text}
                                    </td>

                                    <td>
                                        <button
                                            className="delete-meeting-btn"
                                            onClick={() =>
                                                handleDelete(item.id)
                                            }
                                        >
                                            Xóa
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default AdminMeetingSubtitles;