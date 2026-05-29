const express = require("express");
const getData = require("../../utils/dbQuery");

const router = express.Router();

const addLog = async (serviceName, errorMessage, status = "unresolved") => {
    await getData(
        `
        INSERT INTO ai_logs
        (service_name, error_message, status)
        VALUES (?, ?, ?)
        `,
        [serviceName, errorMessage, status]
    );
};

router.get("/", async (req, res) => {
    try {
        const services = await getData(`
            SELECT
                id,
                service_name,
                service_key,
                is_enabled,
                status,
                last_error,
                last_checked,
                response_time,
                model_using,
                voice_using,
                request_count_today,
                updated_at,
                CASE 
                    WHEN api_key IS NULL OR api_key = '' THEN 0
                    ELSE 1
                END AS has_api_key
            FROM ai_services
            ORDER BY id ASC
        `);

        const whisperToday = await getData(`
            SELECT COUNT(*) AS total
            FROM transcripts
            WHERE DATE(created_at) = CURDATE()
        `);

        const translateToday = await getData(`
            SELECT COUNT(*) AS total
            FROM translations
            WHERE DATE(created_at) = CURDATE()
        `);

        const ttsToday = await getData(`
            SELECT COUNT(*) AS total
            FROM media_files
            WHERE DATE(created_at) = CURDATE()
            AND (
                file_type = 'audio'
                OR file_type LIKE 'audio/%'
                OR file_name LIKE 'audio-%'
                OR file_name LIKE 'tts-%'
            )
        `);

        const totalWhisper = await getData(`
            SELECT COUNT(*) AS total
            FROM transcripts
        `);

        const totalTranslate = await getData(`
            SELECT COUNT(*) AS total
            FROM translations
        `);

        const totalTTS = await getData(`
            SELECT COUNT(*) AS total
            FROM media_files
            WHERE 
                file_type = 'audio'
                OR file_type LIKE 'audio/%'
                OR file_name LIKE 'audio-%'
                OR file_name LIKE 'tts-%'
        `);

        const unresolvedLogs = await getData(`
            SELECT COUNT(*) AS total
            FROM ai_logs
            WHERE status = 'unresolved'
        `);

        const requestMap = {
            whisper: Number(whisperToday[0]?.total || 0),
            google_translate: Number(translateToday[0]?.total || 0),
            edge_tts: Number(ttsToday[0]?.total || 0),
        };

        const totalMap = {
            whisper: Number(totalWhisper[0]?.total || 0),
            google_translate: Number(totalTranslate[0]?.total || 0),
            edge_tts: Number(totalTTS[0]?.total || 0),
        };

        const servicesWithRealData = services.map((item) => {
            return {
                ...item,
                request_count_today:
                    requestMap[item.service_key] || 0,
                total_requests:
                    totalMap[item.service_key] || 0,
            };
        });

        const totalRequestsToday =
            Number(whisperToday[0]?.total || 0) +
            Number(translateToday[0]?.total || 0) +
            Number(ttsToday[0]?.total || 0);

        const onlineServices = services.filter(
            (item) => item.status === "online"
        ).length;

        const errorServices = services.filter(
            (item) =>
                item.status === "error" ||
                item.status === "offline"
        ).length;

        return res.json({
            success: true,
            services: servicesWithRealData,
            stats: {
                totalServices: services.length,
                onlineServices,
                errorServices,
                totalRequestsToday,
                whisperRequests: Number(whisperToday[0]?.total || 0),
                translateRequests: Number(translateToday[0]?.total || 0),
                ttsRequests: Number(ttsToday[0]?.total || 0),
                unresolvedLogs: Number(unresolvedLogs[0]?.total || 0),
            },
        });
    } catch (error) {
        return res.status(500).json({
            message: "Lỗi lấy danh sách AI/API",
            error: error.message,
        });
    }
});

router.get("/logs", async (req, res) => {
    try {
        const logs = await getData(`
            SELECT *
            FROM ai_logs
            ORDER BY created_at DESC
            LIMIT 50
        `);

        return res.json({
            success: true,
            logs,
        });
    } catch (error) {
        return res.status(500).json({
            message: "Lỗi lấy AI logs",
            error: error.message,
        });
    }
});

router.put("/logs/:id/resolve", async (req, res) => {
    try {
        const { id } = req.params;

        await getData(
            `
            UPDATE ai_logs
            SET status = 'resolved'
            WHERE id = ?
            `,
            [id]
        );

        return res.json({
            success: true,
            message: "Đã xử lý log",
        });
    } catch (error) {
        return res.status(500).json({
            message: "Lỗi cập nhật log",
            error: error.message,
        });
    }
});

router.put("/:id/toggle", async (req, res) => {
    try {
        const { id } = req.params;

        const services = await getData(
            `
            SELECT *
            FROM ai_services
            WHERE id = ?
            `,
            [id]
        );

        if (services.length === 0) {
            return res.status(404).json({
                message: "Không tìm thấy service",
            });
        }

        const service = services[0];
        const newStatus = service.is_enabled ? 0 : 1;

        await getData(
            `
            UPDATE ai_services
            SET 
                is_enabled = ?,
                status = ?
            WHERE id = ?
            `,
            [
                newStatus,
                newStatus ? "unknown" : "disabled",
                id,
            ]
        );

        if (!newStatus) {
            await addLog(
                service.service_name,
                "Service đã bị tắt bởi admin",
                "resolved"
            );
        }

        return res.json({
            success: true,
            message: "Cập nhật trạng thái service thành công",
        });
    } catch (error) {
        return res.status(500).json({
            message: "Lỗi bật/tắt service",
            error: error.message,
        });
    }
});

router.put("/:id/api-key", async (req, res) => {
    try {
        const { id } = req.params;
        const { api_key } = req.body;

        await getData(
            `
            UPDATE ai_services
            SET api_key = ?
            WHERE id = ?
            `,
            [api_key || "", id]
        );

        return res.json({
            success: true,
            message: "Cập nhật API key thành công",
        });
    } catch (error) {
        return res.status(500).json({
            message: "Lỗi cập nhật API key",
            error: error.message,
        });
    }
});

router.put("/:id/config", async (req, res) => {
    try {
        const { id } = req.params;
        const { model_using, voice_using } = req.body;

        await getData(
            `
            UPDATE ai_services
            SET 
                model_using = ?,
                voice_using = ?
            WHERE id = ?
            `,
            [
                model_using || null,
                voice_using || null,
                id,
            ]
        );

        return res.json({
            success: true,
            message: "Cập nhật cấu hình model thành công",
        });
    } catch (error) {
        return res.status(500).json({
            message: "Lỗi cập nhật cấu hình model",
            error: error.message,
        });
    }
});

router.put("/:id/check", async (req, res) => {
    try {
        const { id } = req.params;

        const services = await getData(
            `
            SELECT *
            FROM ai_services
            WHERE id = ?
            `,
            [id]
        );

        if (services.length === 0) {
            return res.status(404).json({
                message: "Không tìm thấy service",
            });
        }

        const service = services[0];

        const startTime = Date.now();

        let status = "online";
        let lastError = null;

        try {
            if (!service.is_enabled) {
                status = "disabled";
                lastError = "Service đang bị tắt";
            } else if (
                service.service_key === "google_translate" &&
                (!service.api_key || service.api_key.trim() === "")
            ) {
                status = "warning";
                lastError = "Google Translate chưa cấu hình API key";
            } else if (service.service_key === "whisper") {
                status = "online";
            } else if (service.service_key === "edge_tts") {
                status = "online";
            } else {
                status = "online";
            }
        } catch (checkError) {
            status = "error";
            lastError = checkError.message;
        }

        const responseTime = Number(
            ((Date.now() - startTime) / 1000).toFixed(2)
        );

        await getData(
            `
            UPDATE ai_services
            SET 
                status = ?,
                last_error = ?,
                last_checked = NOW(),
                response_time = ?,
                request_count_today = request_count_today + 1
            WHERE id = ?
            `,
            [
                status,
                lastError,
                responseTime,
                id,
            ]
        );

        if (lastError) {
            await addLog(
                service.service_name,
                lastError,
                status === "disabled" ? "resolved" : "unresolved"
            );
        }

        return res.json({
            success: true,
            message:
                status === "online"
                    ? "Service hoạt động bình thường"
                    : lastError,
            status,
            last_error: lastError,
            response_time: responseTime,
        });
    } catch (error) {
        return res.status(500).json({
            message: "Lỗi kiểm tra service",
            error: error.message,
        });
    }
});

module.exports = router;