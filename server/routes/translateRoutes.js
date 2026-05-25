const express = require("express");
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

const languageNameMap = {
    vi: "Vietnamese",
    en: "English",
    ja: "Japanese",
    ko: "Korean",
    zh: "Chinese",
    "zh-CN": "Chinese",
    fr: "French",
};

const translateText = async (text, targetCode) => {
    const url =
        "https://translate.googleapis.com/translate_a/single" +
        `?client=gtx&sl=auto&tl=${targetCode}&dt=t&q=${encodeURIComponent(text)}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Translate request failed: ${response.status}`);
    }

    const data = await response.json();

    const translatedText = data[0]
        .map((item) => item[0])
        .join("");

    const detectedCode = data[2] || "auto";

    return {
        translatedText,
        detectedLanguage:
            languageNameMap[detectedCode] ||
            detectedCode ||
            "Auto",
    };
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

        const result = await translateText(text, to);

        const finalSourceLanguage = result.detectedLanguage;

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
                finalSourceLanguage,
                targetLanguage,
                text,
                result.translatedText,
            ],
            (err, data) => {
                if (err) {
                    return res.status(500).json({
                        message: "Dịch thành công nhưng lỗi lưu database",
                        error: err.message,
                    });
                }

                return res.json({
                    success: true,
                    message: "Dịch và lưu database thành công",
                    translationId: data.insertId,
                    sourceLanguage: finalSourceLanguage,
                    targetLanguage,
                    translatedText: result.translatedText,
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