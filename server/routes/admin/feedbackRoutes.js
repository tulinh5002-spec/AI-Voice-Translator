const express = require("express");
const db = require("../../config/db");

const router = express.Router();

router.get("/", (req, res) => {
    const sql = `
        SELECT
            f.id,
            f.user_id,
            f.type,
            f.subject,
            f.content,
            f.status,
            f.created_at,
            u.full_name,
            u.email
        FROM feedbacks f
        LEFT JOIN users u ON u.id = f.user_id
        ORDER BY f.created_at DESC
    `;

    db.query(sql, (err, data) => {
        if (err) {
            return res.status(500).json({
                message: "Lỗi lấy feedback",
                error: err.message,
            });
        }

        return res.json({
            success: true,
            feedbacks: data,
        });
    });
});

router.put("/:id/status", (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const sql = `
        UPDATE feedbacks
        SET status = ?
        WHERE id = ?
    `;

    db.query(sql, [status, id], (err) => {
        if (err) {
            return res.status(500).json({
                message: "Lỗi cập nhật trạng thái",
                error: err.message,
            });
        }

        return res.json({
            success: true,
            message: "Cập nhật trạng thái thành công",
        });
    });
});

module.exports = router;