const express = require("express");
const db = require("../config/db");

const router = express.Router();

router.post("/save", (req, res) => {
    const {
        sourceText,
        translatedText,
        sourceLanguage,
        targetLanguage,
        userId,
    } = req.body;

    const sql = `
        INSERT INTO realtime_translations
        (user_id, source_text, translated_text, source_language, target_language)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            userId || null,
            sourceText,
            translatedText,
            sourceLanguage || "Vietnamese",
            targetLanguage,
        ],
        (err, data) => {
            if (err) {
                return res.status(500).json({
                    message: "Lỗi lưu realtime translation",
                    error: err.message,
                });
            }

            return res.json({
                success: true,
                realtimeId: data.insertId,
            });
        }
    );
});

module.exports = router;