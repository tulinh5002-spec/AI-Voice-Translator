import { useState } from "react";
import api from "../api";
import "../styles/Feedback.css";

function Feedback() {
    const [type, setType] = useState("feedback");
    const [subject, setSubject] = useState("");
    const [content, setContent] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!subject || !content) {
            return alert("Vui lòng nhập đầy đủ");
        }

        try {
            setLoading(true);

            const user = JSON.parse(localStorage.getItem("user"));

            await api.post("/feedback", {
                userId: user?.id,
                type,
                subject,
                content,
            });

            alert("Gửi phản hồi thành công");

            setSubject("");
            setContent("");
        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Lỗi gửi feedback"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="feedback-page">
            <div className="feedback-card">
                <h1>Phản hồi hệ thống</h1>

                <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                >
                    <option value="feedback">
                        Feedback
                    </option>

                    <option value="bug">
                        Báo lỗi
                    </option>

                    <option value="suggestion">
                        Góp ý
                    </option>
                </select>

                <input
                    type="text"
                    placeholder="Tiêu đề"
                    value={subject}
                    onChange={(e) =>
                        setSubject(e.target.value)
                    }
                />

                <textarea
                    placeholder="Nhập nội dung..."
                    value={content}
                    onChange={(e) =>
                        setContent(e.target.value)
                    }
                />

                <button onClick={handleSubmit}>
                    {loading
                        ? "Đang gửi..."
                        : "Gửi phản hồi"}
                </button>
            </div>
        </div>
    );
}

export default Feedback;