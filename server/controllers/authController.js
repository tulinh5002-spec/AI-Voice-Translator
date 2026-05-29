const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.register = async (req, res) => {
    try {
        console.log("BODY REGISTER:", req.body);

        const { fullName, email, password } = req.body;

        if (!fullName || !email || !password) {
            return res.status(400).json({
                message: "Vui lòng nhập đầy đủ thông tin",
            });
        }

        const checkSql = "SELECT * FROM users WHERE email = ?";

        db.query(checkSql, [email], async (err, result) => {
            if (err) {
                console.log("CHECK EMAIL ERROR:", err);
                return res.status(500).json({
                    message: "Lỗi kiểm tra email",
                    error: err,
                });
            }

            if (result.length > 0) {
                return res.status(400).json({
                    message: "Email đã tồn tại",
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            const insertSql = `
                INSERT INTO users 
                (full_name, email, password, role) 
                VALUES (?, ?, ?, ?)
            `;

            db.query(
                insertSql,
                [fullName, email, hashedPassword, "user"],
                (err, data) => {
                    if (err) {
                        console.log("INSERT USER ERROR:", err);
                        return res.status(500).json({
                            message: "Lỗi lưu tài khoản vào database",
                            error: err,
                        });
                    }

                    return res.status(201).json({
                        success: true,
                        message: "Đăng ký thành công",
                        userId: data.insertId,
                    });
                }
            );
        });
    } catch (error) {
        console.log("REGISTER SERVER ERROR:", error);
        return res.status(500).json({
            message: "Lỗi server",
            error,
        });
    }
};

exports.login = (req, res) => {
    try {
        console.log("BODY LOGIN:", req.body);

        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Vui lòng nhập email và mật khẩu",
            });
        }

        const sql = `
            SELECT 
                id,
                full_name,
                email,
                password,
                avatar,
                role
            FROM users 
            WHERE email = ?
        `;

        db.query(sql, [email], async (err, result) => {
            if (err) {
                console.log("LOGIN QUERY ERROR:", err);
                return res.status(500).json({
                    message: "Lỗi đăng nhập",
                    error: err,
                });
            }

            if (result.length === 0) {
                return res.status(400).json({
                    message: "Email không tồn tại",
                });
            }

            const user = result[0];

            const isMatch = await bcrypt.compare(
                password,
                user.password
            );

            if (!isMatch) {
                return res.status(400).json({
                    message: "Sai mật khẩu",
                });
            }

            const token = jwt.sign(
                {
                    id: user.id,
                    email: user.email,
                    role: user.role || "user",
                },
                process.env.JWT_SECRET,
                {
                    expiresIn: "7d",
                }
            );

            return res.status(200).json({
                success: true,
                message: "Đăng nhập thành công",
                token,
                user: {
                    id: user.id,
                    full_name: user.full_name,
                    fullName: user.full_name,
                    email: user.email,
                    avatar: user.avatar,
                    role: user.role || "user",
                },
            });
        });
    } catch (error) {
        console.log("LOGIN SERVER ERROR:", error);
        return res.status(500).json({
            message: "Lỗi server",
            error,
        });
    }
};