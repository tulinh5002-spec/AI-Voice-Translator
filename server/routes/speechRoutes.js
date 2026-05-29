const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");
const db = require("../config/db");

const {
    checkAIServiceEnabled,
    saveAILog,
} = require("../utils/aiService");

const router = express.Router();

const audioDir = path.join(__dirname, "..", "uploads", "audio");

if (!fs.existsSync(audioDir)) {
    fs.mkdirSync(audioDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, audioDir);
    },

    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname) || ".mp3";
        cb(null, `audio-${Date.now()}${ext}`);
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

        try {
            await checkAIServiceEnabled("whisper", "Whisper");
        } catch (serviceError) {
            await saveAILog("Whisper", serviceError.message);

            return res.status(403).json({
                message: serviceError.message,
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
                req.file.filename,
                audioPath,
                "audio",
            ],
            (mediaErr, mediaData) => {
                if (mediaErr) {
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
                });

                pythonProcess.on("error", async (error) => {
                    await saveAILog(
                        "Whisper",
                        `Không chạy được Python Whisper: ${error.message}`
                    );

                    return res.status(500).json({
                        message: "Không chạy được Python Whisper",
                        error: error.message,
                    });
                });

                pythonProcess.on("close", async (code) => {
                    if (code !== 0) {
                        await saveAILog(
                            "Whisper",
                            stderr || "Lỗi chạy Whisper Python"
                        );

                        return res.status(500).json({
                            message: "Lỗi chạy Whisper Python",
                            error: stderr,
                        });
                    }

                    try {
                        const result = JSON.parse(stdout.trim());

                        if (!result.success && result.error) {
                            await saveAILog(
                                "Whisper",
                                result.error
                            );

                            return res.status(500).json({
                                message: "Whisper xử lý thất bại",
                                error: result.error,
                            });
                        }

                        const transcript = result.text || "";

                        const insertTranscriptSql = `
                            INSERT INTO transcripts
                            (user_id, media_id, transcript)
                            VALUES (?, ?, ?)
                        `;

                        db.query(
                            insertTranscriptSql,
                            [userId, mediaId, transcript],
                            async (transcriptErr, transcriptData) => {
                                if (transcriptErr) {
                                    await saveAILog(
                                        "Whisper",
                                        `Lỗi lưu transcript: ${transcriptErr.message}`
                                    );

                                    return res.status(500).json({
                                        message: "Lỗi lưu transcript",
                                        error: transcriptErr.message,
                                    });
                                }

                                return res.json({
                                    success: true,
                                    mediaId,
                                    transcriptId: transcriptData.insertId,
                                    transcript,
                                });
                            }
                        );
                    } catch (err) {
                        await saveAILog(
                            "Whisper",
                            `Lỗi đọc kết quả transcript: ${err.message}`
                        );

                        return res.status(500).json({
                            message: "Lỗi đọc kết quả transcript",
                            stdout,
                            stderr,
                            error: err.message,
                        });
                    }
                });
            }
        );
    } catch (error) {
        await saveAILog(
            "Whisper",
            error.message
        );

        return res.status(500).json({
            message: "Lỗi server speech-to-text",
            error: error.message,
        });
    }
});

module.exports = router;