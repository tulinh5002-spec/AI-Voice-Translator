const express = require("express");
const db = require("../../config/db");

const router = express.Router();

const query = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.query(sql, params, (err, data) => {
            if (err) reject(err);
            else resolve(data);
        });
    });
};

router.get("/", async (req, res) => {
    try {
        const totalTranslations = await query(`
            SELECT COUNT(*) AS total FROM translations
        `);

        const totalUsers = await query(`
            SELECT COUNT(*) AS total FROM users
        `);

        const totalFiles = await query(`
            SELECT COUNT(*) AS total FROM media_files
        `);

        const translationsByDay = await query(`
            SELECT 
                DATE(created_at) AS date,
                COUNT(*) AS total
            FROM translations
            GROUP BY DATE(created_at)
            ORDER BY date DESC
            LIMIT 7
        `);

        const topLanguages = await query(`
            SELECT 
                target_language AS language,
                COUNT(*) AS total
            FROM translations
            GROUP BY target_language
            ORDER BY total DESC
            LIMIT 5
        `);

        const activeUsers = await query(`
            SELECT 
                u.id,
                u.full_name,
                u.email,
                COUNT(t.id) AS total
            FROM users u
            LEFT JOIN translations t ON t.user_id = u.id
            GROUP BY u.id, u.full_name, u.email
            ORDER BY total DESC
            LIMIT 5
        `);

        return res.json({
            success: true,
            overview: {
                totalTranslations: totalTranslations[0]?.total || 0,
                totalUsers: totalUsers[0]?.total || 0,
                totalFiles: totalFiles[0]?.total || 0,
            },
            translationsByDay,
            topLanguages,
            activeUsers,
        });
    } catch (error) {
        console.log("REPORT ERROR:", error);

        return res.status(500).json({
            message: "Lỗi lấy báo cáo thống kê",
            error: error.message,
        });
    }
});

router.get("/export-excel", async (req, res) => {
    try {
        const data = await query(`
            SELECT 
                t.id,
                u.full_name,
                u.email,
                t.source_language,
                t.target_language,
                t.source_text,
                t.translated_text,
                t.created_at
            FROM translations t
            LEFT JOIN users u ON u.id = t.user_id
            ORDER BY t.created_at DESC
        `);

        let csv =
            "ID,User,Email,Source Language,Target Language,Source Text,Translated Text,Created At\n";

        data.forEach((item) => {
            csv += [
                item.id,
                item.full_name || "",
                item.email || "",
                item.source_language || "",
                item.target_language || "",
                `"${(item.source_text || "").replace(/"/g, '""')}"`,
                `"${(item.translated_text || "").replace(/"/g, '""')}"`,
                item.created_at || "",
            ].join(",") + "\n";
        });

        res.setHeader("Content-Type", "text/csv; charset=utf-8");
        res.setHeader(
            "Content-Disposition",
            "attachment; filename=report-translations.csv"
        );

        return res.send("\uFEFF" + csv);
    } catch (error) {
        console.log("EXPORT EXCEL ERROR:", error);

        return res.status(500).json({
            message: "Lỗi xuất Excel",
            error: error.message,
        });
    }
});

module.exports = router;