const express = require("express");
const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");
const db = require("../config/db");

const router = express.Router();

const languageMap = {
    Vietnamese: "vi",
    English: "en",
    Japanese: "ja",
    Korean: "ko",
    Chinese: "zh",
    French: "fr",
};

const translateText = async (text, targetLanguage) => {
    const targetCode = languageMap[targetLanguage] || "vi";

    const params = new URLSearchParams({
        client: "gtx",
        sl: "auto",
        tl: targetCode,
        dt: "t",
        q: text.trim(),
    });

    const url = `https://translate.googleapis.com/translate_a/single?${params.toString()}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Lỗi dịch văn bản");
    }

    const data = await response.json();

    return data[0].map((item) => item[0]).join("");
};

router.post("/", async (req, res) => {
    const { text, language, voice, userId } = req.body;

    if (!text) {
        return res.status(400).json({
            message: "Thiếu văn bản cần tạo giọng nói",
        });
    }

    try {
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

        const translatedText = await translateText(text, language);

        const pythonProcess = spawn("python", [
            pythonFile,
            translatedText,
            language,
            outputPath,
            voice || "",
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

        pythonProcess.on("error", (error) => {
            return res.status(500).json({
                message: "Không chạy được Python TTS",
                error: error.message,
            });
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
                    [userId || null, translatedText, language, audioUrl],
                    (err, data) => {
                        if (err) {
                            return res.status(500).json({
                                message:
                                    "Tạo audio thành công nhưng lỗi lưu database",
                                error: err.message,
                            });
                        }

                        return res.json({
                            success: true,
                            message: "Tạo file âm thanh thành công",
                            ttsId: data.insertId,
                            audioUrl,
                            translatedText,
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
    } catch (error) {
        return res.status(500).json({
            message: "Lỗi xử lý TTS",
            error: error.message,
        });
    }
});

module.exports = router;