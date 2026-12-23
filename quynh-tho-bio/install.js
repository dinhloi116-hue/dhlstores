const installSection = document.getElementById("install-area");
const installButton = document.getElementById("install-app");
const installHelp = document.getElementById("install-help");
let installPrompt;

if (!matchMedia("(display-mode: standalone)").matches && !navigator.standalone) {
  installSection.hidden = false;
}

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
});

installButton.addEventListener("click", async () => {
  if (installPrompt) {
    const prompt = installPrompt;
    installPrompt = undefined;
    try {
      await prompt.prompt();
      return;
    } catch {
      // Show the browser menu route when the install prompt is unavailable.
    }
  }
  installHelp.textContent = "Trong Chrome, mở menu ⋮ rồi chọn Cài ứng dụng hoặc Thêm vào màn hình chính. Trên máy tính, mục này có thể nằm trong Truyền, lưu và chia sẻ.";
  installHelp.hidden = false;
});

window.addEventListener("appinstalled", () => {
  installSection.hidden = true;
  installPrompt = undefined;
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(error => {
    console.warn("Không thể đăng ký service worker", error);
  });
}
