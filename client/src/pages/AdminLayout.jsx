import { Outlet, NavLink, useNavigate } from "react-router-dom";

import {
    HiHome,
    HiUsers,
    HiTranslate,
    HiLogout,
    HiFolder,
    HiCog,
    HiChatAlt2,
    HiChartBar,
} from "react-icons/hi";

import "../styles/AdminDashboard.css";
import "../styles/AdminLayout.css";

function AdminLayout() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("adminToken");
        localStorage.removeItem("admin");

        navigate("/");
    };

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <h2>Admin Panel</h2>

                <NavLink to="/admin/dashboard">
                    <HiHome />
                    <span>Dashboard</span>
                </NavLink>

                <NavLink to="/admin/users">
                    <HiUsers />
                    <span>Quản lý người dùng</span>
                </NavLink>

                <NavLink to="/admin/translations">
                    <HiTranslate />
                    <span>Quản lý lịch sử dịch</span>
                </NavLink>

                <NavLink to="/admin/files">
                    <HiFolder />
                    <span>Quản lý file upload</span>
                </NavLink>

                <NavLink to="/admin/languages">
                    <HiTranslate />
                    <span>Quản lý ngôn ngữ</span>
                </NavLink>

                <NavLink to="/admin/ai">
                    <HiCog />
                    <span>Quản lý AI/API</span>
                </NavLink>

                <NavLink to="/admin/meeting-subtitles">
                    <HiChatAlt2 />
                    Quản lý dịch cuộc họp
                </NavLink>

                <NavLink to="/admin/feedback">
                    <HiChatAlt2 />
                    <span>Phản hồi</span>
                </NavLink>

                <NavLink to="/admin/reports">
                    <HiChartBar />
                    <span>Báo cáo thống kê</span>
                </NavLink>

                <button
                    className="admin-logout"
                    onClick={handleLogout}
                >
                    <HiLogout />
                    <span>Đăng xuất</span>
                </button>
            </aside>

            <Outlet />
        </div>
    );
}

export default AdminLayout;