import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import {
    FaFacebookF,
    FaEye,
    FaEyeSlash,
} from "react-icons/fa";
import api from "../api";
import "../styles/Login.css";

function Login() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: "",
        password: "",
    });

    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handleLogin = async (e) => {
        e.preventDefault();

        if (!form.email || !form.password) {
            alert("Vui lòng nhập đầy đủ thông tin");
            return;
        }

        try {
            const res = await api.post("/auth/login", {
                email: form.email,
                password: form.password,
            });

            const token = res.data.token;

            const user =
                res.data.user ||
                res.data.data ||
                res.data.result ||
                res.data.account;

            if (!user || !user.id) {
                console.log("LOGIN RESPONSE:", res.data);
                alert("Đăng nhập thành công nhưng không lấy được thông tin user");
                return;
            }

            localStorage.setItem("token", token || "");
            localStorage.setItem("user", JSON.stringify(user));

            alert(res.data.message || "Đăng nhập thành công");

            if (user.role === "admin") {
                localStorage.setItem("adminToken", token || "");
                localStorage.setItem("admin", JSON.stringify(user));
                navigate("/admin/dashboard");
            } else {
                navigate("/dashboard");
            }
        } catch (error) {
            console.log(error);
            alert(error.response?.data?.message || "Đăng nhập thất bại");
        }
    };

    const handleGoogleLogin = () => {
        window.location.href = "http://localhost:5000/api/auth/google";
    };

    const handleFacebookLogin = () => {
        window.location.href = "http://localhost:5000/api/auth/facebook";
    };

    return (
        <div className="login-page">
            <div className="login-left">
                <div className="floating-card card-one">🎙️ Speech</div>
                <div className="floating-card card-two">🌍 Translate</div>
                <div className="floating-card card-three">🔊 Voice AI</div>

                <div className="login-overlay">
                    <h1>AI Voice Translator</h1>
                    <p>
                        Chuyển đổi giọng nói, dịch đa ngôn ngữ và tạo giọng nói AI nhanh
                        chóng, chính xác.
                    </p>
                </div>
            </div>

            <div className="login-right">
                <form className="login-form" onSubmit={handleLogin}>
                    <h2>Đăng nhập</h2>

                    <p className="login-slogan">
                        Kết nối ngôn ngữ, xóa bỏ rào cản giao tiếp.
                    </p>

                    <div className="social-login">
                        <button
                            type="button"
                            className="social-btn google-btn"
                            onClick={handleGoogleLogin}
                        >
                            <FcGoogle className="social-icon" />
                            Google
                        </button>

                        <button
                            type="button"
                            className="social-btn facebook-btn"
                            onClick={handleFacebookLogin}
                        >
                            <FaFacebookF className="social-icon" />
                            Facebook
                        </button>
                    </div>

                    <div className="divider">
                        <span>hoặc đăng nhập bằng email</span>
                    </div>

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

                    <div className="login-options">
                        <label className="remember">
                            <input type="checkbox" />
                            Ghi nhớ
                        </label>

                        <a href="#">Quên mật khẩu?</a>
                    </div>

                    <button type="submit" className="login-btn">
                        Đăng nhập
                    </button>

                    <p className="register-link">
                        Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}

export default Login;