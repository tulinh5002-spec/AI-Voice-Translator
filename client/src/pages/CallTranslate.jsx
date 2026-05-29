import { useEffect, useState } from "react";
import api from "../api";
import "../styles/CallTranslate.css";

function CallTranslate() {
    const [history, setHistory] = useState([]);

    const user = JSON.parse(localStorage.getItem("user") || "{}");

    const saveUserForExtension = () => {
        const user = JSON.parse(localStorage.getItem("user") || "{}");

        if (!user?.id) {
            alert("Bạn cần đăng nhập trước");
            return;
        }

        localStorage.setItem("meeting_user_id", user.id);
        localStorage.setItem("meeting_user_name", user.name || user.fullName || "User");

        alert(
            "Đã lưu tài khoản cho tiện ích.\nBây giờ hãy vào Google Meet, bấm icon tiện ích và chọn Bật phụ đề."
        );
    };

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            if (!user?.id) return;

            const res = await api.get(
                `/meeting-subtitles/history/${user.id}`
            );

            setHistory(res.data.subtitles || []);
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <div className="call-page">
            <div className="call-header">
                <div>
                    <h1>Dịch cuộc họp Google Meet</h1>
                    <p>
                        Cài tiện ích Chrome, bật khi tham gia Google Meet để
                        hiển thị phụ đề tiếng Việt trực tiếp trong cuộc họp.
                    </p>
                </div>
            </div>

            <div className="extension-guide-card">
                <h2>Hướng dẫn sử dụng</h2>

                <ol>
                    <li>Vào Google Meet.</li>
                    <li>Bấm icon tiện ích và chọn Bật phụ đề.</li>
                </ol>

                <div className="extension-note">
                    Sau khi tắt tiện ích, nội dung đã dịch sẽ được lưu và hiển
                    thị bên dưới.
                </div>

                <button onClick={fetchHistory}>
                    Tải lại lịch sử phụ đề
                </button>
            </div>

            <div className="meeting-history-card">
                <h2>Nội dung đã dịch</h2>

                {history.length === 0 ? (
                    <p className="empty-call">
                        Chưa có nội dung dịch từ cuộc họp.
                    </p>
                ) : (
                    history.map((item) => (
                        <div className="meeting-history-item" key={item.id}>
                            <span>
                                {new Date(item.created_at).toLocaleString(
                                    "vi-VN"
                                )}
                            </span>

                            <p className="meeting-vi">
                                {item.translated_text}
                            </p>

                            <details>
                                <summary>Xem câu gốc</summary>
                                <p>{item.original_text}</p>
                            </details>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default CallTranslate;