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

const videoDir = path.join(__dirname, "..", "uploads", "videos");
const subtitleDir = path.join(__dirname, "..", "uploads", "subtitles");
const exportDir = path.join(__dirname, "..", "uploads", "exports");

[videoDir, subtitleDir, exportDir].forEach((dir) => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, videoDir);
    },

    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname) || ".mp4";
        cb(null, `video-${Date.now()}${ext}`);
    },
});

const upload = multer({ storage });

const languageMap = {
    Vietnamese: "vi",
    English: "en",
    Japanese: "ja",
    Korean: "ko",
    Chinese: "zh-CN",
    French: "fr",
    German: "de",
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const translateText = async (text, targetCode) => {
    if (!text || !text.trim()) {
        return "";
    }

    const safeTargetCode = languageMap[targetCode] || targetCode || "en";

    const params = new URLSearchParams({
        client: "gtx",
        sl: "auto",
        tl: safeTargetCode,
        dt: "t",
        q: text.trim(),
    });

    const url = `https://translate.googleapis.com/translate_a/single?${params.toString()}`;

    const response = await fetch(url, {
        method: "GET",
        headers: {
            "User-Agent": "Mozilla/5.0",
        },
    });

    if (!response.ok) {
        throw new Error(`Translate request failed: ${response.status}`);
    }

    const data = await response.json();

    return data[0].map((item) => item[0]).join("");
};

const formatTimeSRT = (seconds) => {
    const safeSeconds = Number(seconds) || 0;

    return new Date(safeSeconds * 1000)
        .toISOString()
        .substr(11, 12)
        .replace(".", ",");
};

const createSrtContent = (segments) => {
    return segments
        .map((item, index) => {
            return `${index + 1}
${formatTimeSRT(item.start)} --> ${formatTimeSRT(item.end)}
${item.translated || ""}

`;
        })
        .join("");
};

const saveSubtitleHistory = (
    userId,
    language,
    subtitleText,
    subtitleFile
) => {
    const sql = `
        INSERT INTO subtitles
        (user_id, media_id, language, subtitle_text, subtitle_file)
        VALUES (?, ?, ?, ?, ?)
    `;

    return new Promise((resolve, reject) => {
        db.query(
            sql,
            [
                userId || null,
                null,
                language || null,
                typeof subtitleText === "string"
                    ? subtitleText
                    : JSON.stringify(subtitleText || []),
                subtitleFile || null,
            ],
            (err, data) => {
                if (err) reject(err);
                else resolve(data);
            }
        );
    });
};

const saveMediaFile = (userId, fileName, filePath, fileType) => {
    const sql = `
        INSERT INTO media_files
        (user_id, file_name, file_path, file_type)
        VALUES (?, ?, ?, ?)
    `;

    return new Promise((resolve, reject) => {
        db.query(
            sql,
            [
                userId || null,
                fileName,
                filePath,
                fileType,
            ],
            (err, data) => {
                if (err) reject(err);
                else resolve(data);
            }
        );
    });
};

router.post("/upload", upload.single("video"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Vui lòng chọn video",
            });
        }

        const { userId } = req.body;
        const videoUrl = `/uploads/videos/${req.file.filename}`;

        await saveMediaFile(
            userId,
            req.file.filename,
            req.file.path,
            req.file.mimetype || "video/mp4"
        );

        return res.json({
            success: true,
            message: "Upload video thành công",
            videoUrl,
        });
    } catch (error) {
        console.log("UPLOAD VIDEO ERROR:", error);

        await saveAILog(
            "Video Subtitle",
            `Upload video lỗi: ${error.message}`
        );

        return res.status(500).json({
            message: "Lỗi upload video",
            error: error.message,
        });
    }
});

router.post("/generate", upload.single("video"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Vui lòng chọn video",
            });
        }

        try {
            await checkAIServiceEnabled("whisper", "Whisper");
            await checkAIServiceEnabled(
                "google_translate",
                "Google Translate"
            );
        } catch (serviceError) {
            await saveAILog(
                "Video Subtitle",
                serviceError.message
            );

            return res.status(403).json({
                message: serviceError.message,
            });
        }

        const { language, userId } = req.body;
        const videoPath = req.file.path;
        const videoUrl = `/uploads/videos/${req.file.filename}`;

        try {
            await saveMediaFile(
                userId,
                req.file.filename,
                videoPath,
                req.file.mimetype || "video/mp4"
            );
        } catch (mediaError) {
            console.log("SAVE VIDEO MEDIA ERROR:", mediaError.message);
        }

        const pythonFile = path.join(
            __dirname,
            "..",
            "whisper",
            "transcribe_segments.py"
        );

        const pythonProcess = spawn("python", [
            pythonFile,
            path.resolve(videoPath),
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
                    stderr || "Lỗi chạy Whisper"
                );

                return res.status(500).json({
                    message: "Lỗi chạy Whisper",
                    error: stderr,
                });
            }

            try {
                const result = JSON.parse(stdout.trim());

                if (!result.success) {
                    await saveAILog(
                        "Whisper",
                        result.error || "Whisper xử lý thất bại"
                    );

                    return res.status(500).json({
                        message: "Whisper xử lý thất bại",
                        error: result.error,
                    });
                }

                const targetCode = languageMap[language] || "en";
                const translatedSegments = [];

                for (const item of result.segments) {
                    try {
                        await sleep(900);

                        const translatedText = await translateText(
                            item.text,
                            targetCode
                        );

                        translatedSegments.push({
                            start: item.start,
                            end: item.end,
                            original: item.text,
                            translated: translatedText || item.text,
                        });
                    } catch (translateError) {
                        await saveAILog(
                            "Google Translate",
                            `Dịch phụ đề lỗi: ${translateError.message}`
                        );

                        translatedSegments.push({
                            start: item.start,
                            end: item.end,
                            original: item.text,
                            translated: item.text,
                        });
                    }
                }

                const saved = await saveSubtitleHistory(
                    userId,
                    language,
                    translatedSegments,
                    videoUrl
                );

                return res.json({
                    success: true,
                    message: "Tạo phụ đề thành công",
                    subtitleId: saved.insertId,
                    videoUrl,
                    segments: translatedSegments,
                });
            } catch (error) {
                await saveAILog(
                    "Video Subtitle",
                    `Lỗi xử lý phụ đề: ${error.message}`
                );

                return res.status(500).json({
                    message: "Lỗi xử lý phụ đề",
                    error: error.message,
                    stdout,
                    stderr,
                });
            }
        });
    } catch (error) {
        await saveAILog(
            "Video Subtitle",
            error.message
        );

        return res.status(500).json({
            message: "Lỗi server tạo phụ đề",
            error: error.message,
        });
    }
});

router.post("/export", async (req, res) => {
    const { videoUrl, segments, userId, language } = req.body;

    if (
        !videoUrl ||
        !segments ||
        !Array.isArray(segments) ||
        segments.length === 0
    ) {
        return res.status(400).json({
            message: "Thiếu video hoặc phụ đề",
        });
    }

    const validSegments = segments.filter((item) => {
        return (
            item &&
            item.translated &&
            item.translated.trim() &&
            Number(item.end) > Number(item.start)
        );
    });

    if (validSegments.length === 0) {
        return res.status(400).json({
            message: "Phụ đề chưa hợp lệ",
        });
    }

    const videoFileName = path.basename(videoUrl);
    const videoPath = path.join(videoDir, videoFileName);

    if (!fs.existsSync(videoPath)) {
        return res.status(404).json({
            message: "Không tìm thấy video",
        });
    }

    const baseName = `export-${Date.now()}`;
    const exportFileName = `${baseName}.mp4`;

    const srtPath = path.join(subtitleDir, `${baseName}.srt`);
    const outputPath = path.join(exportDir, exportFileName);
    const exportUrl = `/uploads/exports/${exportFileName}`;

    fs.writeFileSync(
        srtPath,
        createSrtContent(validSegments),
        "utf8"
    );

    const safeSrtPath = srtPath
        .replace(/\\/g, "/")
        .replace(/:/g, "\\:");

    const ffmpeg = spawn("ffmpeg", [
        "-y",
        "-i",
        videoPath,
        "-vf",
        `subtitles='${safeSrtPath}':force_style='Fontsize=22,PrimaryColour=&HFFFFFF&,OutlineColour=&H000000&,BorderStyle=3,Outline=1,Shadow=1,Alignment=2,MarginV=45'`,
        "-c:a",
        "copy",
        outputPath,
    ]);

    let stderr = "";

    ffmpeg.stderr.on("data", (data) => {
        stderr += data.toString();
    });

    ffmpeg.on("close", async (code) => {
        if (code !== 0) {
            console.log("FFmpeg error:", stderr);

            await saveAILog(
                "FFmpeg",
                stderr || "Lỗi xuất video"
            );

            return res.status(500).json({
                message: "Lỗi xuất video",
                error: stderr,
            });
        }

        try {
            await saveSubtitleHistory(
                userId,
                language,
                validSegments,
                exportUrl
            );

            await saveMediaFile(
                userId,
                exportFileName,
                outputPath,
                "video/mp4"
            );
        } catch (dbError) {
            console.log(
                "Save export media/history error:",
                dbError.message
            );

            await saveAILog(
                "Video Subtitle",
                `Lưu lịch sử export lỗi: ${dbError.message}`
            );
        }

        return res.json({
            success: true,
            message: "Xuất video thành công",
            exportUrl,
        });
    });
});

module.exports = router;