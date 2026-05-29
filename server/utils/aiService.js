const db = require("../config/db");

const getData = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.query(sql, params, (err, data) => {
            if (err) reject(err);
            else resolve(data);
        });
    });
};

const getAIService = async (serviceKey) => {
    const result = await getData(
        `
        SELECT *
        FROM ai_services
        WHERE service_key = ?
        LIMIT 1
        `,
        [serviceKey]
    );

    return result[0] || null;
};

const checkAIServiceEnabled = async (serviceKey, serviceName) => {
    const service = await getAIService(serviceKey);

    if (!service) {
        throw new Error(`Chưa cấu hình service ${serviceName}`);
    }

    if (!service.is_enabled) {
        throw new Error(`Service ${serviceName} đang bị tắt bởi admin`);
    }

    return service;
};

const saveAILog = async (serviceName, errorMessage) => {
    await getData(
        `
        INSERT INTO ai_logs
        (service_name, error_message, status)
        VALUES (?, ?, 'unresolved')
        `,
        [serviceName, errorMessage]
    );
};

module.exports = {
    getAIService,
    checkAIServiceEnabled,
    saveAILog,
};