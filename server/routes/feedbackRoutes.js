const express = require("express");
const nodemailer = require("nodemailer");
const db = require("../config/db");

const router = express.Router();

const sendConfirmEmail = async ({ to, fullName, type, subject, content }) => {
    if (!to) return;

    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });

    await transporter.sendMail({
        from: `"AI Voice Translator" <${process.env.EMAIL_USER}>`,
        to,
        subject: "Xác nhận phản hồi từ AI Voice Translator",
        html: `
            <h2>Xin chào ${fullName || "bạn"},</h2>
            <p>Hệ thống đã nhận được phản hồi của bạn.</p>

            <p><b>Loại phản hồi:</b> ${type}</p>
            <p><b>Tiêu đề:</b> ${subject}</p>
            <p><b>Nội dung:</b></p>
            <p>${content}</p>

            <hr />
            <p>Cảm ơn bạn đã góp ý để hệ thống hoàn thiện hơn.</p>
        `,
    });
};

router.post("/", async (req, res) => {
    const { userId, type, subject, content } = req.body;

    if (!subject || !content) {
        return res.status(400).json({
            message: "Vui lòng nhập đầy đủ tiêu đề và nội dung",
        });
    }

    const sql = `
        INSERT INTO feedbacks
        (user_id, type, subject, content)
        VALUES (?, ?, ?, ?)
    `;

    db.query(
        sql,
        [userId || null, type || "feedback", subject, content],
        async (err, data) => {
            if (err) {
                return res.status(500).json({
                    message: "Lỗi gửi feedback",
                    error: err.message,
                });
            }

            try {
                if (userId) {
                    const userSql = `
                        SELECT full_name, email
                        FROM users
                        WHERE id = ?
                    `;

                    db.query(userSql, [userId], async (userErr, users) => {
                        if (!userErr && users.length > 0) {
                            await sendConfirmEmail({
                                to: users[0].email,
                                fullName: users[0].full_name,
                                type,
                                subject,
                                content,
                            });
                        }

                        return res.json({
                            success: true,
                            message: "Gửi phản hồi thành công",
                            feedbackId: data.insertId,
                        });
                    });
                } else {
                    return res.json({
                        success: true,
                        message: "Gửi phản hồi thành công",
                        feedbackId: data.insertId,
                    });
                }
            } catch (mailError) {
                return res.json({
                    success: true,
                    message: "Gửi phản hồi thành công nhưng lỗi gửi email xác nhận",
                    feedbackId: data.insertId,
                    emailError: mailError.message,
                });
            }
        }
    );
});

module.exports = router;