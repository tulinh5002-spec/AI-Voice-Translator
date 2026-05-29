import { useEffect, useState } from "react";
import api from "../api";
import "../styles/AdminReports.css";

function AdminReports() {
    const [data, setData] = useState({
        overview: {},
        translationsByDay: [],
        topLanguages: [],
        activeUsers: [],
    });

    const fetchReports = async () => {
        try {
            const res = await api.get("/admin/reports");
            setData(res.data);
        } catch (error) {
            console.log(error);
            alert("Lỗi tải báo cáo thống kê");
        }
    };

    useEffect(() => {
        fetchReports();
    }, []);

    const exportExcel = () => {
        window.open("http://localhost:5000/api/admin/reports/export-excel");
    };

    const exportPDF = () => {
        window.print();
    };

    return (
        <main className="admin-page admin-report-page">
            <div className="report-header">
                <div>
                    <h1>Báo cáo & thống kê</h1>
                    <p>Xuất báo cáo PDF, Excel và theo dõi hoạt động hệ thống.</p>
                </div>

                <div className="report-actions">
                    <button onClick={exportPDF}>Xuất PDF</button>
                    <button onClick={exportExcel}>Xuất Excel</button>
                </div>
            </div>

            <div className="report-stats">
                <div className="report-card">
                    <span>Tổng lượt dịch</span>
                    <b>{data.overview?.totalTranslations || 0}</b>
                </div>

                <div className="report-card">
                    <span>Tổng user</span>
                    <b>{data.overview?.totalUsers || 0}</b>
                </div>

                <div className="report-card">
                    <span>Tổng file upload</span>
                    <b>{data.overview?.totalFiles || 0}</b>
                </div>
            </div>

            <div className="report-grid">
                <div className="report-section">
                    <h2>Lượt dịch theo ngày</h2>

                    {data.translationsByDay.map((item) => (
                        <div className="report-row" key={item.date}>
                            <span>{new Date(item.date).toLocaleDateString("vi-VN")}</span>
                            <b>{item.total}</b>
                        </div>
                    ))}
                </div>

                <div className="report-section">
                    <h2>Ngôn ngữ phổ biến</h2>

                    {data.topLanguages.map((item) => (
                        <div className="report-row" key={item.language}>
                            <span>{item.language}</span>
                            <b>{item.total}</b>
                        </div>
                    ))}
                </div>
            </div>

            <div className="report-section">
                <h2>User hoạt động nhiều</h2>

                <table className="report-table">
                    <thead>
                        <tr>
                            <th>User</th>
                            <th>Email</th>
                            <th>Số lượt dịch</th>
                        </tr>
                    </thead>

                    <tbody>
                        {data.activeUsers.map((item) => (
                            <tr key={item.id}>
                                <td>{item.full_name || "Ẩn danh"}</td>
                                <td>{item.email || "Không có email"}</td>
                                <td>{item.total}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </main>
    );
}

export default AdminReports;