import { useState } from "react";
import api from "../api";
import "../styles/Profile.css";

function Profile() {
    const savedUser = JSON.parse(localStorage.getItem("user") || "{}");

    const [form, setForm] = useState({
        full_name: savedUser.full_name || savedUser.name || "",
        email: savedUser.email || "",
    });

    const [avatar, setAvatar] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(
        savedUser.avatar
            ? `http://localhost:5000${savedUser.avatar}`
            : ""
    );

    const [passwordForm, setPasswordForm] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleAvatarChange = (e) => {
        const file = e.target.files[0];

        if (file) {
            setAvatar(file);
            setAvatarPreview(URL.createObjectURL(file));
        }
    };

    const handleUpdateInfo = async () => {
        const userId = savedUser.id || savedUser.user_id;

        if (!userId) {
            alert("Không tìm thấy user");
            return;
        }

        try {
            const res = await api.put(`/profile/${userId}`, form);

            localStorage.setItem("user", JSON.stringify(res.data.user));

            alert("Cập nhật thông tin thành công");
        } catch (error) {
            console.log(error);
            alert(error.response?.data?.message || "Lỗi cập nhật thông tin");
        }
    };

    const handleUpdateAvatar = async () => {
        const userId = savedUser.id || savedUser.user_id;

        if (!avatar) {
            alert("Vui lòng chọn ảnh đại diện");
            return;
        }

        const formData = new FormData();
        formData.append("avatar", avatar);

        try {
            const res = await api.put(`/profile/${userId}/avatar`, formData);

            localStorage.setItem("user", JSON.stringify(res.data.user));
            setAvatarPreview(`http://localhost:5000${res.data.user.avatar}`);

            alert("Đổi avatar thành công");
        } catch (error) {
            console.log(error);
            alert(error.response?.data?.message || "Lỗi đổi avatar");
        }
    };

    const handleChangePassword = async () => {
        const userId = savedUser.id || savedUser.user_id;

        if (
            !passwordForm.oldPassword ||
            !passwordForm.newPassword ||
            !passwordForm.confirmPassword
        ) {
            alert("Vui lòng nhập đầy đủ mật khẩu");
            return;
        }

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            alert("Mật khẩu mới không khớp");
            return;
        }

        try {
            await api.put(`/profile/${userId}/password`, passwordForm);

            alert("Đổi mật khẩu thành công");

            setPasswordForm({
                oldPassword: "",
                newPassword: "",
                confirmPassword: "",
            });
        } catch (error) {
            console.log(error);
            alert(error.response?.data?.message || "Lỗi đổi mật khẩu");
        }
    };

    return (
        <div className="profile-page">
            <div className="profile-card">
                <div className="profile-header">
                    <h1>Hồ sơ cá nhân</h1>

                    <p>
                        Cập nhật thông tin tài khoản, đổi ảnh đại diện và đổi mật khẩu.
                    </p>
                </div>

                <div className="profile-grid">
                    <div className="profile-box profile-avatar-box">
                        <h3>Ảnh đại diện</h3>

                        <div className="avatar-preview">
                            {avatarPreview ? (
                                <img src={avatarPreview} alt="avatar" />
                            ) : (
                                <span>{form.full_name?.charAt(0) || "U"}</span>
                            )}
                        </div>

                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleAvatarChange}
                        />

                        <button onClick={handleUpdateAvatar}>
                            Đổi avatar
                        </button>
                    </div>

                    <div className="profile-right-scroll">
                        <div className="profile-box">
                            <h3>Cập nhật thông tin</h3>

                            <label>Họ tên</label>
                            <input
                                name="full_name"
                                value={form.full_name}
                                onChange={handleChange}
                                placeholder="Nhập họ tên"
                            />

                            <label>Email</label>
                            <input
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="Nhập email"
                            />

                            <button onClick={handleUpdateInfo}>
                                Lưu thông tin
                            </button>
                        </div>

                        <div className="profile-box">
                            <h3>Đổi mật khẩu</h3>

                            <label>Mật khẩu cũ</label>
                            <input
                                type="password"
                                value={passwordForm.oldPassword}
                                onChange={(e) =>
                                    setPasswordForm({
                                        ...passwordForm,
                                        oldPassword: e.target.value,
                                    })
                                }
                                placeholder="Nhập mật khẩu cũ"
                            />

                            <label>Mật khẩu mới</label>
                            <input
                                type="password"
                                value={passwordForm.newPassword}
                                onChange={(e) =>
                                    setPasswordForm({
                                        ...passwordForm,
                                        newPassword: e.target.value,
                                    })
                                }
                                placeholder="Nhập mật khẩu mới"
                            />

                            <label>Nhập lại mật khẩu mới</label>
                            <input
                                type="password"
                                value={passwordForm.confirmPassword}
                                onChange={(e) =>
                                    setPasswordForm({
                                        ...passwordForm,
                                        confirmPassword: e.target.value,
                                    })
                                }
                                placeholder="Nhập lại mật khẩu mới"
                            />

                            <button onClick={handleChangePassword}>
                                Đổi mật khẩu
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Profile;