import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function OAuthSuccess() {
    const navigate = useNavigate();

    useEffect(() => {
        const handleOAuthLogin = async () => {
            const params = new URLSearchParams(window.location.search);

            const token = params.get("token");
            const user = params.get("user");

            if (!token) {
                navigate("/");
                return;
            }

            localStorage.setItem("token", token);

            if (user) {
                localStorage.setItem(
                    "user",
                    decodeURIComponent(user)
                );

                navigate("/dashboard");
                return;
            }

            try {
                const res = await api.get("/auth/me", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                localStorage.setItem(
                    "user",
                    JSON.stringify(res.data.user)
                );

                navigate("/dashboard");
            } catch (error) {
                console.log(error);

                alert("Không lấy được thông tin user từ Google/Facebook");

                localStorage.removeItem("token");
                localStorage.removeItem("user");

                navigate("/");
            }
        };

        handleOAuthLogin();
    }, [navigate]);

    return <h2>Đang đăng nhập...</h2>;
}

export default OAuthSuccess;