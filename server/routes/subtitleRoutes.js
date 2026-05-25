const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { spawn } = require("child_process");
const db = require("../config/db");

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
    Chinese: "zh",
    French: "fr",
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

    return data[0]
        .map((item) => item[0])
        .join("");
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

router.post("/upload", upload.single("video"), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            message: "Vui lòng chọn video",
        });
    }

    return res.json({
        success: true,
        message: "Upload video thành công",
        videoUrl: `/uploads/videos/${req.file.filename}`,
    });
});

router.post("/generate", upload.single("video"), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            message: "Vui lòng chọn video",
        });
    }

    const { language, userId } = req.body;
    const videoPath = req.file.path;
    const videoUrl = `/uploads/videos/${req.file.filename}`;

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

    pythonProcess.on("error", (error) => {
        return res.status(500).json({
            message: "Không chạy được Python Whisper",
            error: error.message,
        });
    });

    pythonProcess.on("close", async (code) => {
        if (code !== 0) {
            return res.status(500).json({
                message: "Lỗi chạy Whisper",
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
                    console.log(
                        "Translate subtitle error:",
                        translateError.message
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
            return res.status(500).json({
                message: "Lỗi xử lý phụ đề",
                error: error.message,
                stdout,
                stderr,
            });
        }
    });
});

router.post("/export", async (req, res) => {
    const {
        videoUrl,
        segments,
        userId,
        language,
    } = req.body;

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
    const srtPath = path.join(subtitleDir, `${baseName}.srt`);
    const outputPath = path.join(exportDir, `${baseName}.mp4`);
    const exportUrl = `/uploads/exports/${baseName}.mp4`;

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
        } catch (dbError) {
            console.log("Save export history error:", dbError.message);
        }

        return res.json({
            success: true,
            message: "Xuất video thành công",
            exportUrl,
        });
    });
});

module.exports = router;