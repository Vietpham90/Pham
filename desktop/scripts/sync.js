// Chép bản một tệp so-tay-pccc.html (tạo bằng tools/thu-vien.py) vào desktop/app/index.html.
const fs = require("fs"), path = require("path");
const src = path.join(__dirname, "..", "..", "so-tay-pccc.html");
const dir = path.join(__dirname, "..", "app");
fs.mkdirSync(dir, { recursive: true });
fs.copyFileSync(src, path.join(dir, "index.html"));
console.log("app/index.html", fs.statSync(path.join(dir, "index.html")).size, "byte");
