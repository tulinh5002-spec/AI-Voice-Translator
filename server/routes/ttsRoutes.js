const express = require("express");
const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");
const db = require("../config/db");

const router = express.Router();

router.post("/", (req, res) => {
    const { text, language, userId } = req.body;

    if (!text) {
        return res.status(400).json({
            message: "Thiếu văn bản cần tạo giọng nói",
        });
    }

    const audioDir = path.join(__dirname, "..", "uploads", "tts");

    if (!fs.existsSync(audioDir)) {
        fs.mkdirSync(audioDir, { recursive: true });
    }

    const fileName = `tts-${Date.now()}.mp3`;
    const outputPath = path.join(audioDir, fileName);

    const pythonFile = path.join(
        __dirname,
        "..",
        "tts",
        "generate_tts.py"
    );

    const pythonProcess = spawn("py", [
        pythonFile,
        text,
        language,
        outputPath,
    ]);

    let stdout = "";
    let stderr = "";

    pythonProcess.stdout.on("data", (data) => {
        stdout += data.toString("utf8");
    });

    pythonProcess.stderr.on("data", (data) => {
        stderr += data.toString("utf8");
        console.log("TTS PYTHON ERROR:", data.toString("utf8"));
    });

    pythonProcess.on("close", (code) => {
        if (code !== 0) {
            return res.status(500).json({
                message: "Lỗi chạy Python TTS",
                error: stderr,
            });
        }

        try {
            const result = JSON.parse(stdout.trim());

            if (!result.success) {
                return res.status(500).json({
                    message: "Tạo giọng nói thất bại",
                    error: result.error,
                });
            }

            const audioUrl = `/uploads/tts/${fileName}`;

            const sql = `
                INSERT INTO tts_files
                (user_id, text_content, language, audio_path)
                VALUES (?, ?, ?, ?)
            `;

            db.query(
                sql,
                [userId || null, text, language, audioUrl],
                (err, data) => {
                    if (err) {
                        return res.status(500).json({
                            message: "Tạo audio thành công nhưng lỗi lưu database",
                            error: err.message,
                        });
                    }

                    return res.json({
                        success: true,
                        message: "Tạo file âm thanh thành công",
                        ttsId: data.insertId,
                        audioUrl,
                    });
                }
            );
        } catch (err) {
            return res.status(500).json({
                message: "Lỗi đọc kết quả TTS",
                stdout,
                stderr,
                error: err.message,
            });
        }
    });
});

module.exports = router;