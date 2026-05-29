import { useEffect, useState } from "react";
import api from "../api";
import "../styles/AdminFeedback.css";

function AdminFeedback() {
    const [feedbacks, setFeedbacks] = useState([]);

    useEffect(() => {
        fetchFeedbacks();
    }, []);

    const fetchFeedbacks = async () => {
        try {
            const res = await api.get("/admin/feedback");
            setFeedbacks(res.data.feedbacks || []);
        } catch (error) {
            console.log(error);
        }
    };

    const updateStatus = async (id, status) => {
        try {
            await api.put(`/admin/feedback/${id}/status`, {
                status,
            });

            fetchFeedbacks();
        } catch (error) {
            alert("Lỗi cập nhật trạng thái");
        }
    };

    return (
        <main className="admin-page admin-feedback-page">
            <div className="admin-feedback-header">
                <h1>Quản lý phản hồi</h1>
                <p>Xem feedback, báo lỗi và góp ý từ người dùng.</p>
            </div>

            <div className="feedback-table-card">
                <table className="feedback-table">
                    <thead>
                        <tr>
                            <th>Người dùng</th>
                            <th>Email</th>
                            <th>Loại</th>
                            <th>Tiêu đề</th>
                            <th>Nội dung</th>
                            <th>Trạng thái</th>
                        </tr>
                    </thead>

                    <tbody>
                        {feedbacks.map((item) => (
                            <tr key={item.id}>
                                <td>
                                    <b>{item.full_name || "Ẩn danh"}</b>
                                </td>

                                <td>{item.email || "Không có email"}</td>

                                <td>
                                    <span className={`feedback-type ${item.type}`}>
                                        {item.type}
                                    </span>
                                </td>

                                <td>{item.subject}</td>

                                <td className="feedback-content">
                                    {item.content}
                                </td>

                                <td>
                                    <select
                                        className={`feedback-status-select ${item.status}`}
                                        value={item.status || "pending"}
                                        onChange={(e) =>
                                            updateStatus(item.id, e.target.value)
                                        }
                                    >
                                        <option value="pending">Chưa nhận</option>
                                        <option value="resolved">Đã nhận</option>
                                    </select>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </main>
    );
}

export default AdminFeedback;