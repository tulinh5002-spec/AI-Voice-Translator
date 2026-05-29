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

router.get("/meeting-subtitles", async (req, res) => {
    try {
        const data = await query(`
    SELECT 
        ms.id,
        ms.user_id,
        ms.meeting_title,
        ms.original_text,
        ms.translated_text,
        ms.created_at,
        u.full_name,
        u.email
    FROM meeting_subtitles ms
    LEFT JOIN users u ON ms.user_id = u.id
    ORDER BY ms.created_at DESC
`);

        return res.json({
            success: true,
            subtitles: data,
        });
    } catch (error) {
        console.log("ADMIN MEETING LIST ERROR:", error);

        return res.status(500).json({
            message: "Lỗi lấy danh sách dịch cuộc họp",
            error: error.message,
        });
    }
});

router.delete("/meeting-subtitles/:id", async (req, res) => {
    try {
        await query(
            "DELETE FROM meeting_subtitles WHERE id = ?",
            [req.params.id]
        );

        return res.json({
            success: true,
            message: "Đã xóa nội dung dịch cuộc họp",
        });
    } catch (error) {
        console.log("ADMIN MEETING DELETE ERROR:", error);

        return res.status(500).json({
            message: "Lỗi xóa nội dung dịch cuộc họp",
            error: error.message,
        });
    }
});

module.exports = router;