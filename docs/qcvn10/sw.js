// Sổ tay QCVN 10 nay nằm trong Thư viện sổ tay PCCC, dùng chung service worker ở ../sw.js.
// Tệp này gỡ service worker cũ của riêng QCVN 10 (bản đã cài trước đây) và xóa bộ nhớ của nó.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("sotay-qcvn10-")).map((k) => caches.delete(k))))
      .then(() => self.registration.unregister())
  );
});
