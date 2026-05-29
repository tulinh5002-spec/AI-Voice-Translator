import { useEffect, useState } from "react";
import api from "../api";
import "../styles/AdminDashboard.css";

function AdminDashboard() {
    const [loading, setLoading] = useState(true);

    const [stats, setStats] = useState({
        totalUsers: 0,
        totalTranslations: 0,
        totalFiles: 0,
        topLanguage: "Chưa có dữ liệu",
        activity: [],
        languageStats: [],
        recentUsers: [],
    });

    const fetchStats = async () => {
        try {
            const res = await api.get("/admin/dashboard");

            setStats(res.data);
        } catch (error) {
            console.log(error);
            alert("Lỗi tải dữ liệu admin");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    const maxValue = Math.max(
        ...stats.activity.map((item) => item.total),
        1
    );

    return (
        <main className="admin-page">
            <div className="admin-header">
                <div className="admin-header-left">
                    <h1>Dashboard tổng quan</h1>

                    <p>
                        Theo dõi tổng quan hệ thống
                        AI Voice Translator
                    </p>
                </div>


            </div>

            {loading ? (
                <div className="admin-loading">
                    Đang tải dữ liệu...
                </div>
            ) : (
                <>
                    <div className="admin-stats">
                        <div className="admin-card user-card">
                            <span>👤</span>

                            <h2>
                                {stats.totalUsers}
                            </h2>

                            <p>Tổng số user</p>
                        </div>

                        <div className="admin-card translate-card">
                            <span>🌍</span>

                            <h2>
                                {stats.totalTranslations}
                            </h2>

                            <p>Số lượt dịch</p>
                        </div>

                        <div className="admin-card file-card">
                            <span>📁</span>

                            <h2>
                                {stats.totalFiles}
                            </h2>

                            <p>Số file upload</p>
                        </div>

                        <div className="admin-card language-card">
                            <span>⭐</span>

                            <h2>
                                {stats.topLanguage}
                            </h2>

                            <p>
                                Ngôn ngữ được dùng nhiều
                            </p>
                        </div>
                    </div>

                    <div className="admin-content-grid">
                        <div className="admin-chart">
                            <h2>
                                Biểu đồ hoạt động
                            </h2>

                            <div className="chart-bars">
                                {stats.activity.length === 0 ? (
                                    <p>
                                        Chưa có dữ liệu
                                    </p>
                                ) : (
                                    stats.activity.map(
                                        (item) => (
                                            <div
                                                className="chart-item"
                                                key={item.date}
                                            >
                                                <div
                                                    className="chart-bar"
                                                    style={{
                                                        height: `${(item.total / maxValue) * 220}px`,
                                                    }}
                                                ></div>

                                                <b>
                                                    {item.total}
                                                </b>

                                                <small>
                                                    {item.date}
                                                </small>
                                            </div>
                                        )
                                    )
                                )}
                            </div>
                        </div>

                        <div className="admin-panel">
                            <h2>
                                Top ngôn ngữ
                            </h2>

                            {stats.languageStats.length === 0 ? (
                                <p>
                                    Chưa có dữ liệu
                                </p>
                            ) : (
                                stats.languageStats.map(
                                    (item) => (
                                        <div
                                            className="language-row"
                                            key={
                                                item.target_language
                                            }
                                        >
                                            <span>
                                                {
                                                    item.target_language
                                                }
                                            </span>

                                            <b>
                                                {item.total}
                                            </b>
                                        </div>
                                    )
                                )
                            )}
                        </div>
                    </div>

                    <div
                        className="admin-table-card"
                        style={{ marginTop: "24px" }}
                    >
                        <div className="admin-table-header">
                            <h2>
                                Người dùng mới gần đây
                            </h2>
                        </div>

                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Họ tên</th>
                                    <th>Email</th>
                                    <th>Trạng thái</th>
                                    <th>Ngày tạo</th>
                                </tr>
                            </thead>

                            <tbody>
                                {stats.recentUsers.map(
                                    (user) => (
                                        <tr
                                            key={user.id}
                                        >
                                            <td>
                                                {user.id}
                                            </td>

                                            <td>
                                                {user.full_name ||
                                                    "Chưa cập nhật"}
                                            </td>

                                            <td>
                                                {
                                                    user.email
                                                }
                                            </td>

                                            <td>
                                                {user.is_locked ? (
                                                    <span className="status locked">
                                                        Đã khóa
                                                    </span>
                                                ) : (
                                                    <span className="status active">
                                                        Hoạt động
                                                    </span>
                                                )}
                                            </td>

                                            <td>
                                                {
                                                    user.created_at
                                                }
                                            </td>
                                        </tr>
                                    )
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </main>
    );
}

export default AdminDashboard;