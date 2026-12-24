// Ứng dụng desktop "Sổ tay PCCC": mở bản một tệp gồm năm sổ tay (QCVN 06, QCVN 10, QCVN 02, TCVN 7568-14, TCVN 7336), chạy không cần mạng.
const { app, BrowserWindow, Menu, shell, dialog, screen } = require("electron");
const path = require("path");
const fs = require("fs");

const PAGE = path.join(__dirname, "app", "index.html");
const WEB = "https://vietpham90.github.io/Pham/docs/";
const RELEASES = "https://github.com/Vietpham90/Pham/releases/tag/desktop-latest";

if (!app.requestSingleInstanceLock()) app.quit();

let win = null;
const stateFile = () => path.join(app.getPath("userData"), "cua-so.json");

function loadBounds() {
  try {
    const b = JSON.parse(fs.readFileSync(stateFile(), "utf8"));
    // Chỉ dùng lại vị trí cũ nếu cửa sổ còn nằm trong một màn hình đang cắm
    const ok = screen.getAllDisplays().some(d => {
      const a = d.workArea;
      return b.x >= a.x - 50 && b.y >= a.y - 50 && b.x + 200 <= a.x + a.width && b.y + 100 <= a.y + a.height;
    });
    return ok ? b : { width: b.width, height: b.height, maximized: b.maximized };
  } catch (e) { return { width: 1180, height: 860 }; }
}
function saveBounds() {
  if (!win || win.isDestroyed()) return;
  try { fs.writeFileSync(stateFile(), JSON.stringify({ ...win.getNormalBounds(), maximized: win.isMaximized() })); } catch (e) {}
}

const isLocal = url => url.startsWith("file:");

function createWindow() {
  const b = loadBounds();
  win = new BrowserWindow({
    x: b.x, y: b.y, width: Math.max(b.width || 1180, 360), height: Math.max(b.height || 860, 480),
    minWidth: 360, minHeight: 480,
    title: "Sổ tay PCCC",
    backgroundColor: "#efe5d0",
    icon: path.join(__dirname, "build", "icon.png"),
    show: false,
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false }
  });
  if (b.maximized) win.maximize();
  win.once("ready-to-show", () => win.show());
  win.loadFile(PAGE);

  // Liên kết ra ngoài (http, https, mailto) mở bằng trình duyệt mặc định; trang của sổ tay ở lại trong ứng dụng.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^(https?|mailto):/.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (!isLocal(url)) { e.preventDefault(); if (/^(https?|mailto):/.test(url)) shell.openExternal(url); }
  });
  win.webContents.on("page-title-updated", e => e.preventDefault());
  // Không cho trang tải nội dung ngoài khung (webview, cửa sổ con)
  win.webContents.on("will-attach-webview", e => e.preventDefault());

  for (const ev of ["resize", "move", "maximize", "unmaximize"]) win.on(ev, () => { clearTimeout(win._t); win._t = setTimeout(saveBounds, 400); });
  win.on("close", saveBounds);
  win.on("closed", () => { win = null; });
}

function menu() {
  const tpl = [
    { label: "Tệp", submenu: [
      { label: "In…", accelerator: "CmdOrCtrl+P", click: () => win && win.webContents.print({ printBackground: true }) },
      { type: "separator" },
      { label: "Thoát", role: "quit" }
    ] },
    { label: "Sửa", submenu: [
      { label: "Hoàn tác", role: "undo" }, { label: "Làm lại", role: "redo" }, { type: "separator" },
      { label: "Cắt", role: "cut" }, { label: "Sao chép", role: "copy" }, { label: "Dán", role: "paste" }, { label: "Chọn tất cả", role: "selectAll" }
    ] },
    { label: "Xem", submenu: [
      { label: "Về trang chọn sổ tay", accelerator: "CmdOrCtrl+H", click: () => win && win.webContents.executeJavaScript(
        'try { sessionStorage.removeItem("sotay-thu-vien-gan-nhat-mo"); } catch (e) {} location.hash = ""; location.reload();') },
      { label: "Tải lại", role: "reload" },
      { type: "separator" },
      { label: "Phóng to chữ", role: "zoomIn" }, { label: "Thu nhỏ chữ", role: "zoomOut" }, { label: "Cỡ chữ gốc", role: "resetZoom" },
      { type: "separator" },
      { label: "Toàn màn hình", role: "togglefullscreen" },
      ...(app.isPackaged ? [] : [{ label: "Công cụ phát triển", role: "toggleDevTools" }])
    ] },
    { label: "Trợ giúp", submenu: [
      { label: "Tải bản mới nhất…", click: () => shell.openExternal(RELEASES) },
      { label: "Bản web (điện thoại, máy khác)", click: () => shell.openExternal(WEB) },
      { label: "Giới thiệu", click: () => dialog.showMessageBox(win, {
        type: "info", title: "Sổ tay PCCC", message: "Sổ tay PCCC " + app.getVersion(),
        detail: "QCVN 06:2022/BXD + SĐ1:2023 · QCVN 10:2025/BCA · TCVN 7568-14:2025.\n" +
          "Chạy không cần mạng. Số liệu nhập, mục đã lưu được giữ trên máy này.\n" +
          "Sổ tay là tài liệu tóm tắt để tra cứu, không thay thế văn bản quy chuẩn."
      }) }
    ] }
  ];
  if (process.platform === "darwin") tpl.unshift({ label: app.name, submenu: [{ role: "about", label: "Giới thiệu" }, { type: "separator" }, { role: "hide", label: "Ẩn" }, { role: "quit", label: "Thoát" }] });
  Menu.setApplicationMenu(Menu.buildFromTemplate(tpl));
}

app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => { menu(); createWindow(); app.on("activate", () => { if (!BrowserWindow.getAllWindows().length) createWindow(); }); });
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
