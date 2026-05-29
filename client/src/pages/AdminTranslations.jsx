import { useEffect, useState } from "react";
import api from "../api";

import "../styles/AdminDashboard.css";
import "../styles/AdminTranslations.css";

function AdminTranslations() {
    const [translations, setTranslations] = useState([]);
    const [searchTranslation, setSearchTranslation] = useState("");

    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const [loading, setLoading] = useState(false);

    const fetchTranslations = async () => {
        try {
            setLoading(true);

            const res = await api.get(
                `/admin/translations?search=${encodeURIComponent(
                    searchTranslation
                )}&startDate=${startDate}&endDate=${endDate}`
            );

            setTranslations(res.data.translations || []);
        } catch (error) {
            console.log(error);

            alert(
                error.response?.data?.message ||
                "Lỗi tải lịch sử dịch"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTranslations();
    }, []);

    const handleDeleteTranslation = async (id) => {
        const confirmDelete = window.confirm(
            "Bạn có chắc muốn xóa lịch sử dịch này không?"
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/admin/translations/${id}`);

            fetchTranslations();
        } catch (error) {
            console.log(error);

            alert(
                error.response?.data?.message ||
                "Lỗi xóa lịch sử dịch"
            );
        }
    };

    const handleCheckViolation = async (id) => {
        try {
            const res = await api.put(
                `/admin/translations/${id}/check-violation`
            );

            alert(res.data.message);

            fetchTranslations();
        } catch (error) {
            console.log(error);

            alert(
                error.response?.data?.message ||
                "Lỗi kiểm tra nội dung"
            );
        }
    };

    const handleClearFilter = () => {
        setSearchTranslation("");
        setStartDate("");
        setEndDate("");

        setTimeout(() => {
            fetchTranslations();
        }, 0);
    };

    return (
        <main className="admin-page">
            <div className="admin-header">
                <div className="admin-header-left">
                    <h1>Quản lý lịch sử dịch</h1>

                    <p>
                        Xem lịch sử dịch toàn hệ thống,
                        xóa lịch sử và kiểm tra nội dung vi phạm.
                    </p>
                </div>


            </div>

            <div className="admin-table-card">
                <div className="admin-table-header">
                    <h2>Lịch sử dịch toàn hệ thống</h2>

                    <div className="admin-search">
                        <input
                            type="text"
                            placeholder="Tìm nội dung hoặc email..."
                            value={searchTranslation}
                            onChange={(e) =>
                                setSearchTranslation(e.target.value)
                            }
                        />

                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) =>
                                setStartDate(e.target.value)
                            }
                        />

                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) =>
                                setEndDate(e.target.value)
                            }
                        />

                        <button onClick={fetchTranslations}>
                            Lọc
                        </button>

                        <button
                            className="clear-filter-btn"
                            onClick={handleClearFilter}
                        >
                            Xóa lọc
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="admin-loading">
                        Đang tải dữ liệu...
                    </div>
                ) : translations.length === 0 ? (
                    <div className="admin-loading">
                        Không có dữ liệu
                    </div>
                ) : (
                    <div className="admin-table-scroll">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>User</th>
                                    <th>Văn bản gốc</th>
                                    <th>Bản dịch</th>
                                    <th>Ngôn ngữ</th>
                                    <th>Vi phạm</th>
                                    <th>Thời gian</th>
                                    <th>Hành động</th>
                                </tr>
                            </thead>

                            <tbody>
                                {translations.map((item) => (
                                    <tr key={item.id}>
                                        <td>{item.id}</td>

                                        <td>
                                            <b>
                                                {item.full_name ||
                                                    "Ẩn danh"}
                                            </b>

                                            <br />

                                            <small>
                                                {item.email}
                                            </small>
                                        </td>

                                        <td>
                                            <div className="admin-text-cell">
                                                {item.source_text}
                                            </div>
                                        </td>

                                        <td>
                                            <div className="admin-text-cell">
                                                {item.translated_text}
                                            </div>
                                        </td>

                                        <td>
                                            {item.source_language}
                                            {" → "}
                                            {item.target_language}
                                        </td>

                                        <td>
                                            {item.violation_status ===
                                                "violation" ? (
                                                <span className="status locked">
                                                    Vi phạm
                                                </span>
                                            ) : (
                                                <span className="status active">
                                                    Bình thường
                                                </span>
                                            )}
                                        </td>

                                        <td>
                                            {new Date(
                                                item.created_at
                                            ).toLocaleString("vi-VN")}
                                        </td>

                                        <td>
                                            <button
                                                className="lock-btn"
                                                onClick={() =>
                                                    handleCheckViolation(
                                                        item.id
                                                    )
                                                }
                                            >
                                                Kiểm tra
                                            </button>

                                            <button
                                                className="delete-user-btn"
                                                onClick={() =>
                                                    handleDeleteTranslation(
                                                        item.id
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

export default AdminTranslations;