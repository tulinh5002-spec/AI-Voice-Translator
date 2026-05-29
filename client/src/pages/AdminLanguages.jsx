import { useEffect, useMemo, useState } from "react";
import api from "../api";
import "../styles/AdminLanguages.css";

function AdminLanguages() {
    const [languages, setLanguages] = useState([]);

    const [languageName, setLanguageName] =
        useState("");

    const [languageCode, setLanguageCode] =
        useState("");

    const [modelName, setModelName] =
        useState("default");

    const [search, setSearch] = useState("");

    const [sortType, setSortType] =
        useState("az");

    const fetchLanguages = async () => {
        const res = await api.get(
            "/admin/languages"
        );

        setLanguages(res.data.languages || []);
    };

    useEffect(() => {
        fetchLanguages();
    }, []);

    const handleAddLanguage = async () => {
        try {
            await api.post("/admin/languages", {
                language_name: languageName,
                language_code: languageCode,
                model_name: modelName,
            });

            setLanguageName("");
            setLanguageCode("");
            setModelName("default");

            fetchLanguages();
        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Lỗi thêm ngôn ngữ"
            );
        }
    };

    const toggleLanguage = async (id) => {
        await api.put(
            `/admin/languages/${id}/toggle-language`
        );

        fetchLanguages();
    };

    const toggleVoice = async (id) => {
        await api.put(
            `/admin/languages/${id}/toggle-voice`
        );

        fetchLanguages();
    };

    const updateModel = async (id, value) => {
        await api.put(
            `/admin/languages/${id}/model`,
            {
                model_name: value,
            }
        );

        fetchLanguages();
    };

    const deleteLanguage = async (id) => {
        if (
            !window.confirm(
                "Bạn có chắc muốn xóa ngôn ngữ này không?"
            )
        ) {
            return;
        }

        await api.delete(
            `/admin/languages/${id}`
        );

        fetchLanguages();
    };

    const filteredLanguages = useMemo(() => {
        let data = [...languages];

        if (search.trim()) {
            data = data.filter((item) =>
                item.language_name
                    ?.toLowerCase()
                    .includes(
                        search.toLowerCase()
                    )
            );
        }

        if (sortType === "az") {
            data.sort((a, b) =>
                a.language_name.localeCompare(
                    b.language_name
                )
            );
        }

        if (sortType === "za") {
            data.sort((a, b) =>
                b.language_name.localeCompare(
                    a.language_name
                )
            );
        }

        return data;
    }, [languages, search, sortType]);

    return (
        <main className="admin-page">
            <div className="admin-language-header">
                <div>
                    <h1>
                        Quản lý ngôn ngữ hệ
                        thống
                    </h1>

                    <p>
                        Thêm/xóa ngôn ngữ,
                        bật/tắt voice AI và
                        cấu hình model.
                    </p>
                </div>
            </div>

            <div className="language-form-card">
                <h2>
                    Thêm ngôn ngữ hỗ trợ
                </h2>

                <div className="language-form">
                    <input
                        placeholder="Tên ngôn ngữ, ví dụ: Japanese"
                        value={languageName}
                        onChange={(e) =>
                            setLanguageName(
                                e.target.value
                            )
                        }
                    />

                    <input
                        placeholder="Mã, ví dụ: ja"
                        value={languageCode}
                        onChange={(e) =>
                            setLanguageCode(
                                e.target.value
                            )
                        }
                    />

                    <select
                        value={modelName}
                        onChange={(e) =>
                            setModelName(
                                e.target.value
                            )
                        }
                    >
                        <option value="default">
                            Default
                        </option>

                        <option value="whisper">
                            Whisper
                        </option>

                        <option value="gtts">
                            gTTS
                        </option>

                        <option value="google-translate">
                            Google Translate
                        </option>
                    </select>

                    <button
                        onClick={
                            handleAddLanguage
                        }
                    >
                        Thêm
                    </button>
                </div>
            </div>

            <div className="language-table-card">
                <div className="language-table-title">
                    <h2>
                        Danh sách ngôn ngữ
                    </h2>

                    <span>
                        {
                            filteredLanguages.length
                        }{" "}
                        ngôn ngữ
                    </span>
                </div>

                <div className="language-filter">
                    <input
                        type="text"
                        placeholder="Tìm ngôn ngữ..."
                        value={search}
                        onChange={(e) =>
                            setSearch(
                                e.target.value
                            )
                        }
                        className="language-search"
                    />

                    <button
                        className="sort-btn active"
                        onClick={() =>
                            setSortType(sortType === "az" ? "za" : "az")
                        }
                    >
                        {sortType === "az" ? "A → Z" : "Z → A"}
                    </button>

                    <button
                        className="reset-sort-btn"
                        onClick={() => {
                            setSortType("az");
                            setSearch("");
                        }}
                    >
                        Reset
                    </button>
                </div>

                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Ngôn ngữ</th>
                            <th>Mã</th>
                            <th>Trạng thái</th>
                            <th>Voice AI</th>
                            <th>Model</th>
                            <th>Hành động</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredLanguages.map(
                            (item) => (
                                <tr
                                    key={item.id}
                                >
                                    <td>
                                        {item.id}
                                    </td>

                                    <td>
                                        <b>
                                            {
                                                item.language_name
                                            }
                                        </b>
                                    </td>

                                    <td>
                                        <span className="language-code">
                                            {
                                                item.language_code
                                            }
                                        </span>
                                    </td>

                                    <td>
                                        <span
                                            className={
                                                item.is_enabled
                                                    ? "status active"
                                                    : "status locked"
                                            }
                                        >
                                            {item.is_enabled
                                                ? "Đang bật"
                                                : "Đã tắt"}
                                        </span>
                                    </td>

                                    <td>
                                        <span
                                            className={
                                                item.voice_enabled
                                                    ? "status active"
                                                    : "status locked"
                                            }
                                        >
                                            {item.voice_enabled
                                                ? "Voice bật"
                                                : "Voice tắt"}
                                        </span>
                                    </td>

                                    <td>
                                        <select
                                            value={
                                                item.model_name ||
                                                "default"
                                            }
                                            onChange={(
                                                e
                                            ) =>
                                                updateModel(
                                                    item.id,
                                                    e
                                                        .target
                                                        .value
                                                )
                                            }
                                        >
                                            <option value="default">
                                                Default
                                            </option>

                                            <option value="whisper">
                                                Whisper
                                            </option>

                                            <option value="gtts">
                                                gTTS
                                            </option>

                                            <option value="google-translate">
                                                Google
                                                Translate
                                            </option>
                                        </select>
                                    </td>

                                    <td>
                                        <button
                                            className="language-toggle-btn"
                                            onClick={() =>
                                                toggleLanguage(
                                                    item.id
                                                )
                                            }
                                        >
                                            {item.is_enabled
                                                ? "Tắt"
                                                : "Bật"}
                                        </button>

                                        <button
                                            className="voice-toggle-btn"
                                            onClick={() =>
                                                toggleVoice(
                                                    item.id
                                                )
                                            }
                                        >
                                            {item.voice_enabled
                                                ? "Tắt voice"
                                                : "Bật voice"}
                                        </button>

                                        <button
                                            className="language-delete-btn"
                                            onClick={() =>
                                                deleteLanguage(
                                                    item.id
                                                )
                                            }
                                        >
                                            Xóa
                                        </button>
                                    </td>
                                </tr>
                            )
                        )}
                    </tbody>
                </table>
            </div>
        </main>
    );
}

export default AdminLanguages;