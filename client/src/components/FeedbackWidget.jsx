import { useState } from "react";
import { HiChatAlt2, HiX } from "react-icons/hi";
import api from "../api";
import "../styles/FeedbackWidget.css";

function FeedbackWidget() {
    const [open, setOpen] = useState(false);
    const [type, setType] = useState("feedback");
    const [subject, setSubject] = useState("");
    const [content, setContent] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!subject.trim() || !content.trim()) {
            alert("Vui lòng nhập đầy đủ tiêu đề và nội dung");
            return;
        }

        try {
            setLoading(true);

            const user = JSON.parse(localStorage.getItem("user") || "{}");

            await api.post("/feedback", {
                userId: user?.id || null,
                type,
                subject,
                content,
            });

            alert("Gửi phản hồi thành công. Email xác nhận đã được gửi về tài khoản của bạn.");

            setSubject("");
            setContent("");
            setType("feedback");
            setOpen(false);
        } catch (error) {
            alert(error.response?.data?.message || "Lỗi gửi phản hồi");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <button
                className="feedback-floating-btn"
                onClick={() => setOpen(true)}
                title="Gửi phản hồi"
            >
                <HiChatAlt2 />
            </button>

            {open && (
                <div className="feedback-modal-overlay">
                    <div className="feedback-modal">
                        <div className="feedback-modal-header">
                            <div>
                                <h2>Phản hồi hệ thống</h2>
                                <p>Gửi feedback, báo lỗi hoặc góp ý cho admin.</p>
                            </div>

                            <button
                                className="feedback-close-btn"
                                onClick={() => setOpen(false)}
                            >
                                <HiX />
                            </button>
                        </div>

                        <select
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                        >
                            <option value="feedback">Feedback</option>
                            <option value="bug">Báo lỗi</option>
                            <option value="suggestion">Góp ý</option>
                        </select>

                        <input
                            type="text"
                            placeholder="Tiêu đề phản hồi..."
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                        />

                        <textarea
                            placeholder="Nhập nội dung phản hồi..."
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                        />

                        <button
                            className="feedback-submit-btn"
                            onClick={handleSubmit}
                            disabled={loading}
                        >
                            {loading ? "Đang gửi..." : "Gửi phản hồi"}
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}

export default FeedbackWidget;