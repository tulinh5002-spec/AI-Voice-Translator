import { useEffect, useState } from "react";
import api from "../api";
import "../styles/AdminDashboard.css";
import "../styles/AdminUsers.css";

function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [searchUser, setSearchUser] = useState("");
    const [loading, setLoading] = useState(false);

    const fetchUsers = async () => {
        try {
            setLoading(true);

            const res = await api.get(
                `/admin/users?search=${encodeURIComponent(searchUser)}`
            );

            setUsers(res.data.users || []);
        } catch (error) {
            console.log(error);
            alert(
                error.response?.data?.message ||
                "Lỗi tải danh sách user"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleToggleLock = async (id) => {
        try {
            await api.put(`/admin/users/${id}/toggle-lock`);
            fetchUsers();
        } catch (error) {
            console.log(error);
            alert("Lỗi khóa/mở khóa tài khoản");
        }
    };

    const handleDeleteUser = async (id) => {
        const confirmDelete = window.confirm(
            "Bạn có chắc muốn xóa tài khoản này không?"
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/admin/users/${id}`);
            fetchUsers();
        } catch (error) {
            console.log(error);
            alert("Lỗi xóa tài khoản");
        }
    };

    return (
        <main className="admin-page">
            <div className="admin-header">
                <div className="admin-header-left">
                    <h1>Quản lý người dùng</h1>
                    <p>
                        Xem danh sách, tìm kiếm, khóa/mở khóa và xóa tài khoản user.
                    </p>
                </div>

            </div>

            <div className="admin-table-card">
                <div className="admin-table-header">
                    <h2>Danh sách user</h2>

                    <div className="admin-search">
                        <input
                            type="text"
                            placeholder="Tìm theo tên hoặc email..."
                            value={searchUser}
                            onChange={(e) =>
                                setSearchUser(e.target.value)
                            }
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    fetchUsers();
                                }
                            }}
                        />

                        <button onClick={fetchUsers}>
                            Tìm kiếm
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="admin-loading">
                        Đang tải danh sách user...
                    </div>
                ) : users.length === 0 ? (
                    <p>Không tìm thấy user phù hợp.</p>
                ) : (
                    <div className="admin-table-scroll">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Họ tên</th>
                                    <th>Email</th>
                                    <th>Vai trò</th>
                                    <th>Trạng thái</th>
                                    <th>Ngày tạo</th>
                                    <th>Hành động</th>
                                </tr>
                            </thead>

                            <tbody>
                                {users.map((user) => (
                                    <tr key={user.id}>
                                        <td>{user.id}</td>

                                        <td>
                                            {user.full_name ||
                                                "Chưa cập nhật"}
                                        </td>

                                        <td>{user.email}</td>

                                        <td>{user.role}</td>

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
                                            {user.created_at
                                                ? new Date(
                                                    user.created_at
                                                ).toLocaleString("vi-VN")
                                                : "Không có"}
                                        </td>

                                        <td>
                                            <button
                                                className="lock-btn"
                                                onClick={() =>
                                                    handleToggleLock(user.id)
                                                }
                                            >
                                                {user.is_locked
                                                    ? "Mở khóa"
                                                    : "Khóa"}
                                            </button>

                                            <button
                                                className="delete-user-btn"
                                                onClick={() =>
                                                    handleDeleteUser(user.id)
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

export default AdminUsers;