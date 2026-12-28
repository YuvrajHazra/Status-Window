// Builds a portable Windows app from the already-extracted Electron runtime.
// No network needed: copies %LOCALAPPDATA%\electron\dist and drops the app in resources/.
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const APP_NAME = "StatusWindow";
const EXE_NAME = "Status Window";

const SRC_DIST = process.env.ELECTRON_DIST || path.join(process.env.LOCALAPPDATA, "electron", "dist");
const OUT = path.join(ROOT, "dist", APP_NAME);

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}
function rmrf(p) { if (fs.existsSync(p)) fs.rmSync(p, { recursive: true, force: true }); }

if (!fs.existsSync(path.join(SRC_DIST, "electron.exe"))) {
  console.error("Electron runtime not found at: " + SRC_DIST);
  console.error("Set ELECTRON_DIST or extract electron-v37.2.4-win32-x64.zip there first.");
  process.exit(1);
}

console.log("Electron runtime: " + SRC_DIST);
rmrf(OUT);
console.log("Copying runtime -> " + OUT);
copyDir(SRC_DIST, OUT);

// Rename the launcher so the taskbar/process is named for the app.
const oldExe = path.join(OUT, "electron.exe");
const newExe = path.join(OUT, EXE_NAME + ".exe");
fs.renameSync(oldExe, newExe);

// Resources layout for an unpacked Electron app:
//   resources/app/          -> main.js, preload.js, package.json
//   resources/app-ui/       -> the shared web core (index.html, js, css, png)
const resDir = path.join(OUT, "resources");
const appDir = path.join(resDir, "app");
const uiDir = path.join(resDir, "app-ui");
rmrf(appDir);
rmrf(uiDir);

console.log("Copying electron shell -> resources/app");
copyDir(path.join(ROOT, "electron"), appDir);
// Don't ship stray dev files from the electron folder.
rmrf(path.join(appDir, "dist-link.js"));

console.log("Copying web core -> resources/app-ui");
copyDir(path.join(ROOT, "app"), uiDir);

// package.json for the packaged app (main points at main.js).
fs.writeFileSync(path.join(appDir, "package.json"), JSON.stringify({
  name: "status-window",
  productName: EXE_NAME,
  version: "1.0.0",
  description: "Anime fitness tracker with Solo Leveling style system UI",
  main: "main.js",
  author: "Status Window"
}, null, 2));

// Remove the default Electron logo file so nothing references it.
const defIcon = path.join(appDir, "default_app.asar");
if (fs.existsSync(defIcon)) rmrf(defIcon);

console.log("\nBuild complete:");
console.log("  " + newExe);
console.log("Launch it, or double-click in Explorer.");
