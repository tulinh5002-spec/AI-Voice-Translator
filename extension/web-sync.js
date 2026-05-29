const user = JSON.parse(localStorage.getItem("user") || "{}");

if (user?.id) {
    chrome.storage.local.set({
        userId: user.id,
        userName: user.name || user.fullName || user.email || "User",
    });

    console.log("Đã đồng bộ user sang extension:", user.id);
}