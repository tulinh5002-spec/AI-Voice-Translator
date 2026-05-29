const express = require("express");
const getData = require("../../utils/dbQuery");

const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const keyword = req.query.search || "";
        const startDate = req.query.startDate || "";
        const endDate = req.query.endDate || "";

        let sql = `
            SELECT
                t.id,
                t.user_id,
                u.full_name,
                u.email,
                t.source_text,
                t.translated_text,
                t.source_language,
                t.target_language,
                t.violation_status,
                t.created_at
            FROM translations t
            LEFT JOIN users u ON t.user_id = u.id
            WHERE (
                t.source_text LIKE ?
                OR t.translated_text LIKE ?
                OR u.email LIKE ?
            )
        `;

        const params = [
            `%${keyword}%`,
            `%${keyword}%`,
            `%${keyword}%`,
        ];

        if (startDate) {
            sql += ` AND t.created_at >= ?`;
            params.push(`${startDate} 00:00:00`);
        }

        if (endDate) {
            sql += ` AND t.created_at <= ?`;
            params.push(`${endDate} 23:59:59`);
        }

        sql += ` ORDER BY t.created_at DESC`;

        const translations = await getData(sql, params);

        return res.json({
            success: true,
            translations,
        });
    } catch (error) {
        return res.status(500).json({
            message: "Lỗi lấy lịch sử dịch",
            error: error.message,
        });
    }
});

router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        await getData(
            `
            DELETE FROM translations
            WHERE id = ?
            `,
            [id]
        );

        return res.json({
            success: true,
            message: "Xóa lịch sử dịch thành công",
        });
    } catch (error) {
        return res.status(500).json({
            message: "Lỗi xóa lịch sử dịch",
            error: error.message,
        });
    }
});

router.put("/:id/check-violation", async (req, res) => {
    try {
        const { id } = req.params;

        const translation = await getData(
            `
            SELECT *
            FROM translations
            WHERE id = ?
            `,
            [id]
        );

        if (translation.length === 0) {
            return res.status(404).json({
                message: "Không tìm thấy dữ liệu",
            });
        }

        const text = `
            ${translation[0].source_text}
            ${translation[0].translated_text}
        `.toLowerCase();

        const badWords = [
            "địt",
            "fuck",
            "sex",
            "dm",
            "ngu",
            "cặc",
        ];

        let violation = "normal";

        for (const word of badWords) {
            if (text.includes(word)) {
                violation = "violation";
                break;
            }
        }

        await getData(
            `
            UPDATE translations
            SET violation_status = ?
            WHERE id = ?
            `,
            [violation, id]
        );

        return res.json({
            success: true,
            message:
                violation === "violation"
                    ? "Đã phát hiện nội dung vi phạm"
                    : "Nội dung bình thường",
            violation_status: violation,
        });
    } catch (error) {
        return res.status(500).json({
            message: "Lỗi kiểm tra nội dung",
            error: error.message,
        });
    }
});

module.exports = router;