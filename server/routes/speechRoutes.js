const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");
const db = require("../config/db");

const router = express.Router();

const uploadDir = path.join(__dirname, "..", "uploads");

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, Date.now() + ext);
    },
});

const upload = multer({ storage });

router.post("/upload", upload.single("file"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Không có file được upload",
            });
        }

        const userId = req.body.userId || null;
        const audioPath = req.file.path;

        const insertMediaSql = `
            INSERT INTO media_files
            (user_id, file_name, file_path, file_type)
            VALUES (?, ?, ?, ?)
        `;

        db.query(
            insertMediaSql,
            [
                userId,
                req.file.originalname,
                audioPath,
                req.file.mimetype,
            ],
            (mediaErr, mediaData) => {
                if (mediaErr) {
                    console.log("Save media error:", mediaErr);

                    return res.status(500).json({
                        message: "Lỗi lưu file media",
                        error: mediaErr.message,
                    });
                }

                const mediaId = mediaData.insertId;

                const pythonFile = path.join(
                    __dirname,
                    "..",
                    "whisper",
                    "transcribe.py"
                );

                const pythonProcess = spawn("py", [
                    pythonFile,
                    path.resolve(audioPath),
                ]);

                let stdout = "";
                let stderr = "";

                pythonProcess.stdout.on("data", (data) => {
                    stdout += data.toString("utf8");
                });

                pythonProcess.stderr.on("data", (data) => {
                    stderr += data.toString("utf8");
                    console.log("PYTHON ERROR:", data.toString());
                });

                pythonProcess.on("close", (code) => {
                    if (code !== 0) {
                        return res.status(500).json({
                            message: "Lỗi chạy Whisper Python",
                            error: stderr,
                        });
                    }

                    try {
                        const result = JSON.parse(stdout.trim());

                        if (!result.success) {
                            return res.status(500).json({
                                message: "Whisper xử lý thất bại",
                                error: result.error,
                            });
                        }

                        const transcript = result.text;

                        const insertTranscriptSql = `
                            INSERT INTO transcripts
                            (user_id, media_id, transcript)
                            VALUES (?, ?, ?)
                        `;

                        db.query(
                            insertTranscriptSql,
                            [userId, mediaId, transcript],
                            (transcriptErr, transcriptData) => {
                                if (transcriptErr) {
                                    console.log("Save transcript error:", transcriptErr);

                                    return res.status(500).json({
                                        message: "Lỗi lưu transcript",
                                        error: transcriptErr.message,
                                    });
                                }

                                return res.json({
                                    success: true,
                                    message: "Chuyển giọng nói thành văn bản và lưu database thành công",
                                    mediaId,
                                    transcriptId: transcriptData.insertId,
                                    transcript,
                                });
                            }
                        );
                    } catch (err) {
                        console.log("Parse JSON error:", err);
                        console.log("Python stdout:", stdout);
                        console.log("Python stderr:", stderr);

                        return res.status(500).json({
                            message: "Lỗi đọc kết quả transcript",
                            stdout,
                            stderr,
                        });
                    }
                });
            }
        );
    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Lỗi server speech-to-text",
            error: error.message,
        });
    }
});

module.exports = router;