const express = require("express");
const getData = require("../../utils/dbQuery");

const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const keyword = req.query.search || "";

        const users = await getData(
            `
            SELECT id, full_name, email, role, avatar, is_locked, created_at
            FROM users
            WHERE role = 'user'
            AND (
                full_name LIKE ?
                OR email LIKE ?
            )
            ORDER BY created_at DESC
            `,
            [`%${keyword}%`, `%${keyword}%`]
        );

        return res.json({
            success: true,
            users,
        });
    } catch (error) {
        return res.status(500).json({
            message: "Lỗi lấy danh sách user",
            error: error.message,
        });
    }
});

router.put("/:id/toggle-lock", async (req, res) => {
    try {
        const { id } = req.params;

        const user = await getData(
            `
            SELECT id, is_locked
            FROM users
            WHERE id = ? AND role = 'user'
            `,
            [id]
        );

        if (user.length === 0) {
            return res.status(404).json({
                message: "Không tìm thấy user",
            });
        }

        const newStatus = user[0].is_locked ? 0 : 1;

        await getData(
            `
            UPDATE users
            SET is_locked = ?
            WHERE id = ? AND role = 'user'
            `,
            [newStatus, id]
        );

        return res.json({
            success: true,
            message: newStatus ? "Đã khóa tài khoản" : "Đã mở khóa tài khoản",
            is_locked: newStatus,
        });
    } catch (error) {
        return res.status(500).json({
            message: "Lỗi khóa/mở khóa user",
            error: error.message,
        });
    }
});

router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const user = await getData(
            `
            SELECT id
            FROM users
            WHERE id = ? AND role = 'user'
            `,
            [id]
        );

        if (user.length === 0) {
            return res.status(404).json({
                message: "Không tìm thấy user",
            });
        }

        await getData(
            `
            DELETE FROM users
            WHERE id = ? AND role = 'user'
            `,
            [id]
        );

        return res.json({
            success: true,
            message: "Xóa user thành công",
        });
    } catch (error) {
        return res.status(500).json({
            message: "Lỗi xóa user",
            error: error.message,
        });
    }
});

module.exports = router;