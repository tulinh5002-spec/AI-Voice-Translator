const express = require("express");
const getData = require("../../utils/dbQuery");

const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const languages = await getData(`
            SELECT 
                language_name,
                language_code,
                voice_enabled,
                model_name
            FROM system_languages
            WHERE is_enabled = 1
            ORDER BY language_name ASC
        `);

        return res.json({
            success: true,
            languages,
        });
    } catch (error) {
        return res.status(500).json({
            message: "Lỗi lấy danh sách ngôn ngữ",
            error: error.message,
        });
    }
});

router.get("/voice", async (req, res) => {
    try {
        const languages = await getData(`
            SELECT 
                language_name,
                language_code,
                voice_enabled,
                model_name
            FROM system_languages
            WHERE is_enabled = 1
            AND voice_enabled = 1
            ORDER BY language_name ASC
        `);

        return res.json({
            success: true,
            languages,
        });
    } catch (error) {
        return res.status(500).json({
            message: "Lỗi lấy danh sách voice",
            error: error.message,
        });
    }
});

module.exports = router;