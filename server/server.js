const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const { spawn } = require("child_process");

dotenv.config();

require("./config/db");

const passport = require("passport");
require("./config/passport");

const authRoutes = require("./routes/authRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(passport.initialize());

app.use("/api/auth", authRoutes);
app.use("/api/speech", require("./routes/speechRoutes"));
app.use("/api/translate", require("./routes/translateRoutes"));
app.use("/api/tts", require("./routes/ttsRoutes"));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/whisper", express.static(path.join(__dirname, "whisper")));

app.use("/api/realtime", require("./routes/realtimeRoutes"));
app.use("/api/subtitle", require("./routes/subtitleRoutes"));
app.use("/api/history", require("./routes/historyRoutes"));
app.use("/api/profile", require("./routes/profileRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/languages", require("./routes/languageRoutes"));
app.use("/api/meeting-subtitles", require("./routes/meetingSubtitleRoutes"));
app.use("/api/admin-meetings", require("./routes/adminMeetingRoutes"));
app.use("/api/feedback", feedbackRoutes);

app.get("/", (req, res) => {
    res.send("Server is running");
});

const languageMap = {
    Vietnamese: "vi",
    English: "en",
    Japanese: "ja",
    Korean: "ko",
    Chinese: "zh-CN",
    French: "fr",
    German: "de",
};

const translateText = async (text, targetLanguage) => {
    const targetCode = languageMap[targetLanguage] || "vi";

    const url =
        "https://translate.googleapis.com/translate_a/single" +
        `?client=gtx&sl=auto&tl=${targetCode}&dt=t&q=${encodeURIComponent(text)}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Lỗi dịch audio cuộc họp");
    }

    const data = await response.json();

    return data[0].map((item) => item[0]).join("");
};

const convertWebmToWav = (inputPath) => {
    return new Promise((resolve, reject) => {
        const outputPath = inputPath.replace(".webm", ".wav");

        const ffmpeg = spawn("ffmpeg", [
            "-y",
            "-i",
            inputPath,
            "-vn",
            "-acodec",
            "pcm_s16le",
            "-ar",
            "16000",
            "-ac",
            "1",
            outputPath,
        ]);

        let stderr = "";

        ffmpeg.stderr.on("data", (data) => {
            stderr += data.toString();
        });

        ffmpeg.on("error", (error) => {
            reject(error);
        });

        ffmpeg.on("close", (code) => {
            if (code !== 0) {
                return reject(
                    new Error(stderr || "FFmpeg convert failed")
                );
            }

            resolve(outputPath);
        });
    });
};

const transcribeAudio = (audioPath) => {
    return new Promise((resolve, reject) => {
        const pythonFile = path.join(
            __dirname,
            "whisper",
            "transcribe.py"
        );

        const py = spawn("python", [
            pythonFile,
            path.resolve(audioPath),
        ]);

        let stdout = "";
        let stderr = "";

        py.stdout.on("data", (data) => {
            stdout += data.toString("utf8");
        });

        py.stderr.on("data", (data) => {
            stderr += data.toString("utf8");
        });

        py.on("error", (error) => {
            reject(error);
        });

        py.on("close", (code) => {
            if (code !== 0) {
                reject(new Error(stderr || "Lỗi Whisper"));
                return;
            }

            try {
                const cleanOutput = stdout.trim();

                if (!cleanOutput) {
                    resolve("");
                    return;
                }

                const result = JSON.parse(cleanOutput);
                resolve(result.text || "");
            } catch (error) {
                reject(error);
            }
        });
    });
};

app.listen(PORT, () => {
    console.log(`Server running on ${PORT}`);
});