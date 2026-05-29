const express = require("express");
const db = require("../config/db");

const router = express.Router();

const query = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.query(sql, params, (err, data) => {
            if (err) reject(err);
            else resolve(data);
        });
    });
};

const translateToVietnamese = async (text) => {
    const url =
        "https://translate.googleapis.com/translate_a/single" +
        `?client=gtx&sl=auto&tl=vi&dt=t&q=${encodeURIComponent(text)}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Lỗi dịch phụ đề");
    }

    const data = await response.json();

    return data[0].map((item) => item[0]).join("");
};

router.post("/translate", async (req, res) => {
    try {
        const {
            text,
            userId,
            meetingTitle,
        } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({
                message: "Thiếu nội dung cần dịch",
            });
        }

        const translatedText = await translateToVietnamese(text);

        await query(
            `
            INSERT INTO meeting_subtitles
            (user_id, meeting_title, original_text, translated_text)
            VALUES (?, ?, ?, ?)
            `,
            [
                userId || null,
                meetingTitle || "Google Meet",
                text,
                translatedText,
            ]
        );

        return res.json({
            success: true,
            originalText: text,
            translatedText,
        });
    } catch (error) {
        return res.status(500).json({
            message: "Lỗi dịch phụ đề cuộc họp",
            error: error.message,
        });
    }
});

router.get("/history/:userId", async (req, res) => {
    try {
        const { userId } = req.params;

        const data = await query(
            `
            SELECT *
            FROM meeting_subtitles
            WHERE user_id = ?
            ORDER BY created_at DESC
            LIMIT 100
            `,
            [userId]
        );

        return res.json({
            success: true,
            subtitles: data,
        });
    } catch (error) {
        return res.status(500).json({
            message: "Lỗi lấy lịch sử phụ đề",
            error: error.message,
        });
    }
});

module.exports = router;