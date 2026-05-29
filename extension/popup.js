const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const userStatus = document.getElementById("userStatus");
const sourceLanguageSelect = document.getElementById("sourceLanguage");
const targetLanguageSelect = document.getElementById("targetLanguage");

const getUserFromStorage = () => {
    return new Promise((resolve) => {
        chrome.storage.local.get(["userId", "userName"], resolve);
    });
};

const sendMessageToMeetTab = (message) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const tab = tabs[0];

        if (!tab?.id || !tab.url?.includes("meet.google.com")) {
            alert("Bạn phải mở và đứng ở tab Google Meet trước.");
            return;
        }

        chrome.tabs.sendMessage(tab.id, message, () => {
            if (chrome.runtime.lastError) {
                alert("Hãy reload lại tab Google Meet rồi bấm lại.");
            }
        });
    });
};

const loadUserStatus = async () => {
    const result = await getUserFromStorage();

    if (result.userId) {
        userStatus.innerText =
            `Đã nhận tài khoản: ${result.userName || "User"} (#${result.userId})`;
        startBtn.disabled = false;
    } else {
        userStatus.innerText =
            "Chưa nhận được tài khoản. Hãy quay lại web và bấm Dịch cuộc họp trước.";
        startBtn.disabled = true;
    }
};

startBtn.addEventListener("click", async () => {
    const result = await getUserFromStorage();

    if (!result.userId) {
        alert("Chưa có tài khoản.");
        return;
    }

    await chrome.storage.local.set({
        subtitleEnabled: true,
        sourceLanguage: sourceLanguageSelect.value,
        targetLanguage: targetLanguageSelect.value,
    });

    sendMessageToMeetTab({
        type: "START_SUBTITLE",
        userId: result.userId,
        sourceLanguage: sourceLanguageSelect.value,
        targetLanguage: targetLanguageSelect.value,
    });
});

stopBtn.addEventListener("click", async () => {
    await chrome.storage.local.set({
        subtitleEnabled: false,
    });

    sendMessageToMeetTab({
        type: "STOP_SUBTITLE",
    });
});

loadUserStatus();