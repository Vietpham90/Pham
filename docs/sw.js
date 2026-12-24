// Offline cache cho Thư viện sổ tay PCCC (trang chọn + mọi sổ tay). Tăng VERSION mỗi khi một trang thay đổi.
const VERSION = "sotay-pccc-v57";
const PAGES = ["./", "qcvn06/", "qcvn10/", "qcvn02/", "tcvn7568-14/", "tcvn7336/", "huong-dan/"];
const CORE = [...PAGES, "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "icon-maskable-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Đưa ".../qcvn10/index.html", ".../qcvn10" về khóa "…/qcvn10/" để mỗi trang có đúng một bản trong bộ nhớ.
function pageKey(url) {
  const u = new URL(url);
  let p = u.pathname.replace(/index\.html$/, "");
  if (!p.endsWith("/")) p += "/";
  return u.origin + p;
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Trang: lấy mạng trước để nhận bản mới, mất mạng thì dùng bản đã lưu của đúng trang đó.
  if (req.mode === "navigate") {
    const key = pageKey(req.url);
    event.respondWith(
      fetch(req)
        .then((res) => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(key, copy)); } return res; })
        .catch(() => caches.match(key).then((hit) => hit || caches.match(new URL("./", self.registration.scope).href)))
    );
    return;
  }

  // Tệp cùng nguồn và Google Fonts: bộ nhớ trước, rồi mạng.
  if (url.origin === location.origin || url.hostname.endsWith("fonts.googleapis.com") || url.hostname.endsWith("fonts.gstatic.com")) {
    event.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
        return res;
      }))
    );
  }
});
