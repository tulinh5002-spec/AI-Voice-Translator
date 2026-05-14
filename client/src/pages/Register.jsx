import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import api from "../api";
import {
    FaFacebookF,
    FaEye,
    FaEyeSlash,
} from "react-icons/fa";
import "../styles/Register.css";

function Register() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleRegister = async (e) => {
        e.preventDefault();

        if (!form.fullName || !form.email || !form.password || !form.confirmPassword) {
            alert("Vui lòng nhập đầy đủ thông tin");
            return;
        }

        if (form.password !== form.confirmPassword) {
            alert("Mật khẩu xác nhận không khớp");
            return;
        }

        try {
            const res = await api.post("/auth/register", {
                fullName: form.fullName,
                email: form.email,
                password: form.password,
            });

            alert(res.data.message);
            navigate("/");
        } catch (error) {
            console.log(error);
            alert(error.response?.data?.message || "Đăng ký thất bại");
        }
    };

    return (
        <div className="register-page">
            <div className="register-left">
                <div className="floating-card card-one">🎙️ Speech</div>
                <div className="floating-card card-two">🌍 Translate</div>
                <div className="floating-card card-three">🔊 Voice AI</div>

                <div className="register-overlay">
                    <h1>AI Voice Translator</h1>
                    <p>
                        Tạo tài khoản để sử dụng hệ thống chuyển đổi giọng nói, dịch đa
                        ngôn ngữ và tạo giọng nói AI nhanh chóng.
                    </p>
                </div>
            </div>

            <div className="register-right">
                <form className="register-form" onSubmit={handleRegister}>
                    <h2>Đăng ký</h2>
                    <p className="register-slogan">
                        Bắt đầu hành trình kết nối ngôn ngữ cùng AI.
                    </p>

                    <div className="social-register">
                        <button type="button" className="social-btn google-btn">
                            <FcGoogle className="social-icon" />
                            Google
                        </button>

                        <button type="button" className="social-btn facebook-btn">
                            <FaFacebookF className="social-icon" />
                            Facebook
                        </button>
                    </div>

                    <div className="divider">
                        <span>hoặc đăng ký bằng email</span>
                    </div>

                    <label>Họ và tên</label>
                    <input
                        type="text"
                        name="fullName"
                        placeholder="Nhập họ và tên"
                        value={form.fullName}
                        onChange={handleChange}
                    />

                    <label>Email</label>
                    <input
                        type="email"
                        name="email"
                        placeholder="Nhập email"
                        value={form.email}
                        onChange={handleChange}
                    />

                    <label>Mật khẩu</label>
                    <div className="password-input">
                        <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            placeholder="Nhập mật khẩu"
                            value={form.password}
                            onChange={handleChange}
                        />

                        <span
                            className="toggle-password"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? <FaEyeSlash /> : <FaEye />}
                        </span>
                    </div>

                    <label>Xác nhận mật khẩu</label>
                    <div className="password-input">
                        <input
                            type={showConfirmPassword ? "text" : "password"}
                            name="confirmPassword"
                            placeholder="Nhập lại mật khẩu"
                            value={form.confirmPassword}
                            onChange={handleChange}
                        />

                        <span
                            className="toggle-password"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                            {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                        </span>
                    </div>

                    <button type="submit" className="register-btn">
                        Đăng ký
                    </button>

                    <p className="login-link">
                        Đã có tài khoản? <Link to="/">Đăng nhập ngay</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}

export default Register;