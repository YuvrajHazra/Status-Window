// Point Electron's path.txt at the manually extracted binary.
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "dist");
if (fs.existsSync(path.join(dir, "electron.exe"))) {
  fs.writeFileSync(path.join(__dirname, "path.txt"), dir);
  console.log("electron path ->", dir);
} else {
  console.error("No electron.exe in", dir);
  process.exit(1);
}
