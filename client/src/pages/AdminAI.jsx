import { useEffect, useState } from "react";
import api from "../api";
import "../styles/AdminAI.css";

function AdminAI() {
    const [services, setServices] = useState([]);
    const [logs, setLogs] = useState([]);
    const [stats, setStats] = useState({});
    const [apiKeys, setApiKeys] = useState({});
    const [showKeys, setShowKeys] = useState({});
    const [testingId, setTestingId] = useState(null);
    const [configs, setConfigs] = useState({});

    const fetchServices = async () => {
        try {
            const res = await api.get("/admin/ai");

            setServices(res.data.services || []);
            setStats(res.data.stats || {});
        } catch (error) {
            console.log(error);
            alert("Lỗi tải danh sách AI/API");
        }
    };

    const fetchLogs = async () => {
        try {
            const res = await api.get("/admin/ai/logs");
            setLogs(res.data.logs || []);
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        fetchServices();
        fetchLogs();
    }, []);

    const reloadData = () => {
        fetchServices();
        fetchLogs();
    };

    const toggleService = async (id) => {
        await api.put(`/admin/ai/${id}/toggle`);
        reloadData();
    };

    const checkService = async (id) => {
        try {
            setTestingId(id);

            const res = await api.put(`/admin/ai/${id}/check`);

            alert(
                res.data.message ||
                "Đã kiểm tra service"
            );

            reloadData();
        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Lỗi kiểm tra service"
            );
        } finally {
            setTestingId(null);
        }
    };

    const saveApiKey = async (id) => {
        await api.put(`/admin/ai/${id}/api-key`, {
            api_key: apiKeys[id] || "",
        });

        alert("Đã lưu API key");
        reloadData();
    };

    const saveConfig = async (id) => {
        await api.put(`/admin/ai/${id}/config`, {
            model_using: configs[id]?.model_using || "",
            voice_using: configs[id]?.voice_using || "",
        });

        alert("Đã lưu cấu hình model");
        reloadData();
    };

    const resolveLog = async (id) => {
        await api.put(`/admin/ai/logs/${id}/resolve`);
        fetchLogs();
    };

    const getStatusClass = (status) => {
        if (status === "online") return "online";
        if (status === "offline") return "offline";
        if (status === "warning") return "warning";
        if (status === "error") return "error";
        if (status === "disabled") return "disabled";
        if (status === "loading") return "loading";
        return "unknown";
    };

    const formatDateTime = (value) => {
        if (!value) return "Chưa kiểm tra";

        return new Date(value).toLocaleString("vi-VN");
    };

    const getDefaultModel = (service) => {
        if (service.service_key === "whisper") return "Whisper Large";
        if (service.service_key === "google_translate") return "Google Translate API";
        if (service.service_key === "edge_tts") return "Edge TTS Neural";
        return "Default";
    };

    const getDefaultVoice = (service) => {
        if (service.service_key === "edge_tts") return "en-US-AriaNeural";
        return "Không áp dụng";
    };

    return (
        <main className="admin-page admin-ai-page">
            <div className="admin-ai-header">
                <div>
                    <h1>Quản lý AI/API</h1>
                    <p>
                        Kiểm tra trạng thái service, cấu hình API key,
                        theo dõi lỗi AI và thống kê request.
                    </p>
                </div>


            </div>

            <div className="ai-stats-grid">
                <div className="ai-stat-card">
                    <span>Tổng request hôm nay</span>
                    <b>{stats.totalRequestsToday || 0}</b>
                </div>

                <div className="ai-stat-card">
                    <span>Whisper requests</span>
                    <b>{stats.whisperRequests || 0}</b>
                </div>

                <div className="ai-stat-card">
                    <span>Translate requests</span>
                    <b>{stats.translateRequests || 0}</b>
                </div>

                <div className="ai-stat-card">
                    <span>TTS requests</span>
                    <b>{stats.ttsRequests || 0}</b>
                </div>
            </div>

            <div className="ai-overview-grid">
                {services.map((item) => (
                    <div className="ai-service-card" key={item.id}>
                        <div className="ai-card-top">
                            <h2>{item.service_name}</h2>

                            <span
                                className={`ai-status ${getStatusClass(
                                    testingId === item.id ? "loading" : item.status
                                )}`}
                            >
                                {testingId === item.id
                                    ? "loading"
                                    : item.status || "unknown"}
                            </span>
                        </div>

                        <p>
                            {item.service_key === "whisper" &&
                                "Nhận diện giọng nói, chuyển audio/video thành văn bản."}

                            {item.service_key === "google_translate" &&
                                "Dịch văn bản đa ngôn ngữ."}

                            {item.service_key === "edge_tts" &&
                                "Chuyển văn bản thành giọng nói AI."}
                        </p>

                        <div className="ai-meta">
                            <div>
                                <span>Model đang dùng</span>
                                <b>{item.model_using || getDefaultModel(item)}</b>
                            </div>

                            <div>
                                <span>Voice</span>
                                <b>{item.voice_using || getDefaultVoice(item)}</b>
                            </div>

                            <div>
                                <span>Kiểm tra lần cuối</span>
                                <b>{formatDateTime(item.last_checked)}</b>
                            </div>

                            <div>
                                <span>Tốc độ phản hồi</span>
                                <b>{item.response_time || 0}s</b>
                            </div>
                            <div>
                                <span>Request hôm nay</span>
                                <b>{item.request_count_today || 0}</b>
                            </div>

                            <div>
                                <span>Tổng request</span>
                                <b>{item.total_requests || 0}</b>
                            </div>
                        </div>

                        <div className="ai-card-actions">
                            <button
                                className={item.is_enabled ? "ai-off-btn" : "ai-on-btn"}
                                onClick={() => toggleService(item.id)}
                            >
                                {item.is_enabled ? "Tắt service" : "Bật service"}
                            </button>

                            <button
                                className="ai-check-btn"
                                onClick={() => checkService(item.id)}
                                disabled={testingId === item.id}
                            >
                                {testingId === item.id
                                    ? "Đang test..."
                                    : "Test service"}
                            </button>
                        </div>

                        {item.last_error && (
                            <div className="ai-error-box">
                                {item.last_error}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div className="ai-config-card">
                <h2>Cấu hình API key & Model</h2>

                <table>
                    <thead>
                        <tr>
                            <th>Service</th>
                            <th>API key</th>
                            <th>Model</th>
                            <th>Voice</th>
                            <th>Trạng thái</th>
                            <th>Cập nhật</th>
                        </tr>
                    </thead>

                    <tbody>
                        {services.map((item) => (
                            <tr key={item.id}>
                                <td>
                                    <b>{item.service_name}</b>
                                    <br />
                                    <small>
                                        {item.has_api_key
                                            ? "Đã có API key"
                                            : "Chưa có API key"}
                                    </small>
                                </td>

                                <td>
                                    <div className="api-key-box">
                                        <input
                                            type={showKeys[item.id] ? "text" : "password"}
                                            placeholder="Nhập API key..."
                                            value={apiKeys[item.id] || ""}
                                            onChange={(e) =>
                                                setApiKeys({
                                                    ...apiKeys,
                                                    [item.id]: e.target.value,
                                                })
                                            }
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowKeys({
                                                    ...showKeys,
                                                    [item.id]: !showKeys[item.id],
                                                })
                                            }
                                        >
                                            👁
                                        </button>
                                    </div>
                                </td>

                                <td>
                                    <input
                                        placeholder={getDefaultModel(item)}
                                        value={configs[item.id]?.model_using || ""}
                                        onChange={(e) =>
                                            setConfigs({
                                                ...configs,
                                                [item.id]: {
                                                    ...configs[item.id],
                                                    model_using: e.target.value,
                                                },
                                            })
                                        }
                                    />
                                </td>

                                <td>
                                    <input
                                        placeholder={getDefaultVoice(item)}
                                        value={configs[item.id]?.voice_using || ""}
                                        onChange={(e) =>
                                            setConfigs({
                                                ...configs,
                                                [item.id]: {
                                                    ...configs[item.id],
                                                    voice_using: e.target.value,
                                                },
                                            })
                                        }
                                    />
                                </td>

                                <td>
                                    <span className={`ai-status ${getStatusClass(item.status)}`}>
                                        {item.status || "unknown"}
                                    </span>
                                </td>

                                <td>
                                    <button
                                        className="ai-save-btn"
                                        onClick={() => saveApiKey(item.id)}
                                    >
                                        Lưu key
                                    </button>

                                    <button
                                        className="ai-model-btn"
                                        onClick={() => saveConfig(item.id)}
                                    >
                                        Lưu model
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="ai-log-card">
                <div className="ai-log-title">
                    <h2>AI Logs / Error Logs</h2>
                    <span>{logs.length} log</span>
                </div>

                <table>
                    <thead>
                        <tr>
                            <th>Thời gian</th>
                            <th>Service</th>
                            <th>Lỗi</th>
                            <th>Trạng thái</th>
                            <th>Hành động</th>
                        </tr>
                    </thead>

                    <tbody>
                        {logs.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="ai-empty-log">
                                    Chưa có log lỗi AI.
                                </td>
                            </tr>
                        ) : (
                            logs.map((log) => (
                                <tr key={log.id}>
                                    <td>{formatDateTime(log.created_at)}</td>
                                    <td><b>{log.service_name}</b></td>
                                    <td>{log.error_message}</td>
                                    <td>
                                        <span
                                            className={
                                                log.status === "resolved"
                                                    ? "log-status resolved"
                                                    : "log-status unresolved"
                                            }
                                        >
                                            {log.status === "resolved"
                                                ? "Đã xử lý"
                                                : "Chưa xử lý"}
                                        </span>
                                    </td>
                                    <td>
                                        {log.status !== "resolved" && (
                                            <button
                                                className="log-resolve-btn"
                                                onClick={() => resolveLog(log.id)}
                                            >
                                                Đánh dấu xử lý
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </main>
    );
}

export default AdminAI;