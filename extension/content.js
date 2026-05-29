let sourceLanguage = "en-US";
let targetLanguage = "Vietnamese";
let recognition = null;
let enabled = false;
let userId = null;
let subtitleBox = null;
let clearSubtitleTimer = null;
let lastText = "";
let translating = false;
let speechBuffer = "";
let speechTimer = null;
let lastSavedText = "";

const API_URL = "http://localhost:5000/api/meeting-subtitles/translate";

const sourceLanguageMap = {
    auto: "en-US",
    English: "en-US",
    Vietnamese: "vi-VN",
    Korean: "ko-KR",
    Japanese: "ja-JP",
    Chinese: "zh-CN",
    French: "fr-FR",
    "en-US": "en-US",
    "vi-VN": "vi-VN",
    "ko-KR": "ko-KR",
    "ja-JP": "ja-JP",
    "zh-CN": "zh-CN",
    "fr-FR": "fr-FR",
};

const createSubtitleBox = () => {
    if (subtitleBox) return;

    subtitleBox = document.createElement("div");
    subtitleBox.id = "ai-vietnamese-subtitle";
    subtitleBox.innerText = "Đang nghe...";

    document.body.appendChild(subtitleBox);
};

const updateSubtitle = (text) => {
    createSubtitleBox();

    if (!text || !text.trim()) return;

    subtitleBox.innerText = text.trim();

    clearTimeout(clearSubtitleTimer);

    clearSubtitleTimer = setTimeout(() => {
        if (subtitleBox && enabled) {
            subtitleBox.innerText = "Đang nghe...";
        }
    }, 7000);
};

const translateText = async (text) => {
    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            text,
            userId,
            meetingTitle: document.title || "Google Meet",
            targetLanguage,
        }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Lỗi dịch");
    }

    return data.translatedText;
};

const restartRecognition = () => {
    if (!enabled || !recognition) return;

    setTimeout(() => {
        try {
            recognition.start();
        } catch (error) {
            console.log("RESTART SPEECH ERROR:", error);
        }
    }, 500);
};

const startSubtitle = () => {
    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("Chrome không hỗ trợ nhận diện giọng nói");
        return;
    }

    stopSubtitle();

    enabled = true;
    lastText = "";
    translating = false;

    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = sourceLanguageMap[sourceLanguage] || "en-US";

    createSubtitleBox();
    subtitleBox.innerText = "Đang nghe...";

    recognition.onresult = async (event) => {
        let interimText = "";
        let finalText = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
            const text = event.results[i][0].transcript.trim();

            if (event.results[i].isFinal) {
                finalText += text + " ";
            } else {
                interimText += text + " ";
            }
        }

        if (interimText.trim()) {
            updateSubtitle(interimText.trim());
        }

        if (finalText.trim()) {
            speechBuffer += " " + finalText.trim();

            updateSubtitle(speechBuffer.trim());

            clearTimeout(speechTimer);

            speechTimer = setTimeout(async () => {
                const paragraph = speechBuffer.trim();

                if (!paragraph || paragraph === lastSavedText) return;

                lastSavedText = paragraph;
                speechBuffer = "";

                try {
                    const translated = await translateText(paragraph);

                    if (translated && translated.trim()) {
                        updateSubtitle(translated);
                    }
                } catch (error) {
                    console.log("SUBTITLE ERROR:", error);
                }
            }, 4000);
        }
    };

    recognition.onerror = (event) => {
        console.log("SPEECH ERROR:", event.error);

        if (
            event.error === "not-allowed" ||
            event.error === "service-not-allowed"
        ) {
            enabled = false;
            alert("Bạn cần cấp quyền micro cho Google Meet/Chrome.");
        }
    };

    recognition.onend = () => {
        restartRecognition();
    };

    try {
        recognition.start();
    } catch (error) {
        console.log("START SPEECH ERROR:", error);
    }
};

const stopSubtitle = () => {
    enabled = false;

    clearTimeout(clearSubtitleTimer);
    clearTimeout(speechTimer);

    speechBuffer = "";
    lastSavedText = "";

    if (recognition) {
        try {
            recognition.onend = null;
            recognition.stop();
        } catch (error) {
            console.log("STOP SPEECH ERROR:", error);
        }

        recognition = null;
    }

    if (subtitleBox) {
        subtitleBox.remove();
        subtitleBox = null;
    }
};

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "START_SUBTITLE") {
        userId = message.userId || null;
        sourceLanguage = message.sourceLanguage || "en-US";
        targetLanguage = message.targetLanguage || "Vietnamese";

        startSubtitle();

        sendResponse({
            success: true,
            message: "Subtitle started",
        });
    }

    if (message.type === "STOP_SUBTITLE") {
        stopSubtitle();

        sendResponse({
            success: true,
            message: "Subtitle stopped",
        });
    }

    return true;
});

chrome.storage.local.get(
    ["subtitleEnabled", "userId", "sourceLanguage", "targetLanguage"],
    (result) => {
        if (result.subtitleEnabled) {
            userId = result.userId || null;
            sourceLanguage = result.sourceLanguage || "en-US";
            targetLanguage = result.targetLanguage || "Vietnamese";

            startSubtitle();
        }
    }
);