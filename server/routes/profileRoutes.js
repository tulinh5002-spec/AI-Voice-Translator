const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const bcrypt = require("bcryptjs");
const db = require("../config/db");

const router = express.Router();

const avatarDir = path.join(__dirname, "..", "uploads", "avatars");

if (!fs.existsSync(avatarDir)) {
    fs.mkdirSync(avatarDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, avatarDir);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname) || ".png";
        cb(null, `avatar-${Date.now()}${ext}`);
    },
});

const upload = multer({ storage });

router.put("/:userId", (req, res) => {
    const { userId } = req.params;
    const { full_name, email } = req.body;

    const sql = `
        UPDATE users
        SET full_name = ?, email = ?
        WHERE id = ?
    `;

    db.query(sql, [full_name, email, userId], (err) => {
        if (err) {
            return res.status(500).json({
                message: "Lỗi cập nhật thông tin",
                error: err.message,
            });
        }

        db.query(
            "SELECT id, full_name, email, avatar, provider FROM users WHERE id = ?",
            [userId],
            (selectErr, data) => {
                if (selectErr) {
                    return res.status(500).json({
                        message: "Lỗi lấy thông tin user",
                    });
                }

                return res.json({
                    success: true,
                    user: data[0],
                });
            }
        );
    });
});

router.put("/:userId/avatar", upload.single("avatar"), (req, res) => {
    const { userId } = req.params;

    if (!req.file) {
        return res.status(400).json({
            message: "Vui lòng chọn avatar",
        });
    }

    const avatarPath = `/uploads/avatars/${req.file.filename}`;

    db.query(
        "UPDATE users SET avatar = ? WHERE id = ?",
        [avatarPath, userId],
        (err) => {
            if (err) {
                return res.status(500).json({
                    message: "Lỗi đổi avatar",
                    error: err.message,
                });
            }

            db.query(
                "SELECT id, full_name, email, avatar, provider FROM users WHERE id = ?",
                [userId],
                (selectErr, data) => {
                    if (selectErr) {
                        return res.status(500).json({
                            message: "Lỗi lấy thông tin user",
                        });
                    }

                    return res.json({
                        success: true,
                        user: data[0],
                    });
                }
            );
        }
    );
});

router.put("/:userId/password", (req, res) => {
    const { userId } = req.params;
    const { oldPassword, newPassword } = req.body;

    db.query(
        "SELECT password, provider FROM users WHERE id = ?",
        [userId],
        async (err, data) => {
            if (err) {
                return res.status(500).json({
                    message: "Lỗi kiểm tra mật khẩu",
                    error: err.message,
                });
            }

            if (data.length === 0) {
                return res.status(404).json({
                    message: "Không tìm thấy user",
                });
            }

            if (data[0].provider && data[0].provider !== "local") {
                return res.status(400).json({
                    message: "Tài khoản Google/Facebook không đổi mật khẩu tại đây",
                });
            }

            const isMatch = await bcrypt.compare(
                oldPassword,
                data[0].password
            );

            if (!isMatch) {
                return res.status(400).json({
                    message: "Mật khẩu cũ không đúng",
                });
            }

            const hashedPassword = await bcrypt.hash(newPassword, 10);

            db.query(
                "UPDATE users SET password = ? WHERE id = ?",
                [hashedPassword, userId],
                (updateErr) => {
                    if (updateErr) {
                        return res.status(500).json({
                            message: "Lỗi cập nhật mật khẩu",
                            error: updateErr.message,
                        });
                    }

                    return res.json({
                        success: true,
                        message: "Đổi mật khẩu thành công",
                    });
                }
            );
        }
    );
});

module.exports = router;