const express = require("express");
const db = require("../config/db");

const router = express.Router();

router.get("/:userId", async (req, res) => {
    const { userId } = req.params;

    try {
        const getData = (sql, params = []) => {
            return new Promise((resolve, reject) => {
                db.query(sql, params, (err, data) => {
                    if (err) reject(err);
                    else resolve(data);
                });
            });
        };

        const translations = await getData(
            `
            SELECT 
                id,
                source_text,
                translated_text,
                source_language,
                target_language,
                created_at
            FROM translations
            WHERE user_id = ?
            ORDER BY created_at DESC
            `,
            [userId]
        );

        const files = await getData(
            `
            SELECT
                id,
                file_name,
                file_type,
                file_path,
                created_at
            FROM media_files
            WHERE user_id = ?
            ORDER BY created_at DESC
            `,
            [userId]
        );

        const audios = await getData(
            `
            SELECT
                id,
                text_content,
                language,
                audio_path,
                created_at
            FROM tts_files
            WHERE user_id = ?
            ORDER BY created_at DESC
            `,
            [userId]
        );

        const videos = await getData(
            `
            SELECT
                id,
                language,
                subtitle_text,
                subtitle_file,
                created_at
            FROM subtitles
            WHERE user_id = ?
            ORDER BY created_at DESC
            `,
            [userId]
        );

        const transcripts = await getData(
            `
            SELECT
                id,
                transcript,
                created_at
            FROM transcripts
            WHERE user_id = ?
            ORDER BY created_at DESC
            `,
            [userId]
        );

        const realtimeTranslations = await getData(
            `
            SELECT
                id,
                source_text,
                translated_text,
                source_language,
                target_language,
                created_at
            FROM realtime_translations
            WHERE user_id = ?
            ORDER BY created_at DESC
            `,
            [userId]
        );

        return res.json({
            success: true,
            translations,
            files,
            audios,
            videos,
            transcripts,
            realtimeTranslations,
        });
    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Lỗi lấy lịch sử",
            error: error.message,
        });
    }
});

router.delete("/subtitle/:id", (req, res) => {
    const { id } = req.params;

    const sql = `
        DELETE FROM subtitles
        WHERE id = ?
    `;

    db.query(sql, [id], (err) => {
        if (err) {
            return res.status(500).json({
                message: "Lỗi xóa video",
                error: err.message,
            });
        }

        return res.json({
            success: true,
            message: "Xóa video thành công",
        });
    });
});

module.exports = router;