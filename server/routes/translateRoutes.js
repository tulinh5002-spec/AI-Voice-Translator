const express = require("express");
const { translate } = require("@vitalets/google-translate-api");
const db = require("../config/db");

const router = express.Router();

const languageMap = {
    Vietnamese: "vi",
    English: "en",
    Japanese: "ja",
    Korean: "ko",
    Chinese: "zh-CN",
    French: "fr",
};

router.post("/", async (req, res) => {
    try {
        const {
            text,
            sourceLanguage,
            targetLanguage,
            userId,
            transcriptId,
        } = req.body;

        if (!text || !targetLanguage) {
            return res.status(400).json({
                message: "Thiếu văn bản hoặc ngôn ngữ cần dịch",
            });
        }

        const to = languageMap[targetLanguage] || "en";

        const result = await translate(text, { to });

        const translatedText = result.text;

        const sql = `
            INSERT INTO translations
            (
                user_id,
                transcript_id,
                source_language,
                target_language,
                source_text,
                translated_text
            )
            VALUES (?, ?, ?, ?, ?, ?)
        `;

        db.query(
            sql,
            [
                userId || null,
                transcriptId || null,
                sourceLanguage || null,
                targetLanguage,
                text,
                translatedText,
            ],
            (err, data) => {
                if (err) {
                    console.log("Save translation error:", err);

                    return res.status(500).json({
                        message: "Dịch thành công nhưng lỗi lưu database",
                        error: err.message,
                    });
                }

                return res.json({
                    success: true,
                    message: "Dịch và lưu database thành công",
                    translationId: data.insertId,
                    translatedText,
                });
            }
        );
    } catch (error) {
        console.log("Translate error:", error);

        return res.status(500).json({
            message: "Lỗi khi dịch văn bản",
            error: error.message,
        });
    }
});

module.exports = router;