const express = require("express");
const getData = require("../../utils/dbQuery");

const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const users = await getData(`
            SELECT COUNT(*) AS total
            FROM users
            WHERE role = 'user'
        `);

        const translations = await getData(`
            SELECT COUNT(*) AS total
            FROM translations
        `);

        const files = await getData(`
            SELECT COUNT(*) AS total
            FROM media_files
        `);

        const topLanguage = await getData(`
            SELECT target_language, COUNT(*) AS total
            FROM translations
            GROUP BY target_language
            ORDER BY total DESC
            LIMIT 1
        `);

        const activity = await getData(`
            SELECT DATE(created_at) AS date, COUNT(*) AS total
            FROM translations
            WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
            GROUP BY DATE(created_at)
            ORDER BY DATE(created_at)
        `);

        const languageStats = await getData(`
            SELECT target_language, COUNT(*) AS total
            FROM translations
            GROUP BY target_language
            ORDER BY total DESC
            LIMIT 5
        `);

        const recentUsers = await getData(`
            SELECT id, full_name, email, role, is_locked, created_at
            FROM users
            WHERE role = 'user'
            ORDER BY created_at DESC
            LIMIT 6
        `);

        return res.json({
            success: true,
            totalUsers: users[0].total,
            totalTranslations: translations[0].total,
            totalFiles: files[0].total,
            topLanguage: topLanguage[0]?.target_language || "Chưa có dữ liệu",
            activity,
            languageStats,
            recentUsers,
        });
    } catch (error) {
        return res.status(500).json({
            message: "Lỗi lấy dữ liệu dashboard admin",
            error: error.message,
        });
    }
});

module.exports = router;