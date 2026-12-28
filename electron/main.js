const { app, BrowserWindow, Menu, Tray, nativeImage, shell, globalShortcut, protocol } = require("electron");
const path = require("path");
const fs = require("fs");

// Where the web UI lives: electron/../app in dev, and Resources/app-ui when packaged.
const APP_DIR = app.isPackaged
  ? path.join(process.resourcesPath, "app-ui")
  : path.join(__dirname, "..", "app");

// Custom privileged scheme. file:// disables localStorage in Electron, which would
// silently prevent the app from saving progress, so we serve the UI from app://.
protocol.registerSchemesAsPrivileged([
  { scheme: "app", privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } }
]);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".json": "application/json; charset=utf-8",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2"
};

let mainWindow = null;
let tray = null;

function registerAppScheme() {
  protocol.handle("app", (request) => {
    const reqUrl = new URL(request.url);
    // app://statuswindow/<path>  ->  APP_DIR/<path>
    let rel = decodeURIComponent(reqUrl.pathname);
    if (rel === "/" || rel === "") rel = "/index.html";
    const target = path.normalize(path.join(APP_DIR, rel));
    // Directory-traversal guard: only serve files inside APP_DIR.
    if (target !== APP_DIR && !target.startsWith(APP_DIR + path.sep)) {
      return new Response("Forbidden", { status: 403 });
    }
    if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
      return new Response("Not found", { status: 404 });
    }
    const ext = path.extname(target).toLowerCase();
    return new Response(fs.readFileSync(target), {
      headers: { "Content-Type": MIME[ext] || "application/octet-stream" }
    });
  });
}

function createWindow() {
  const iconPath = path.join(APP_DIR, "tray.png");
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 900,
    minHeight: 600,
    title: "Status Window — Anime Fitness Coach",
    backgroundColor: "#070912",
    show: false,
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
      preload: path.join(__dirname, "preload.js"),
      webSecurity: true
    }
  });

  mainWindow.loadURL("app://statuswindow/index.html").catch((err) => {
    console.error("Failed to load app:", err);
  });

  mainWindow.once("ready-to-show", () => mainWindow.show());

  mainWindow.on("close", (event) => {
    if (app.isQuitting) return;
    if (!app.quitting && process.platform === "win32" && tray) {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  // Never let the window leave the app:// origin, and only open https links externally.
  mainWindow.webContents.on("will-navigate", (e, url) => {
    if (!url.startsWith("app://")) e.preventDefault();
  });
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://")) shell.openExternal(url);
    return { action: "deny" };
  });
  mainWindow.webContents.on("did-fail-load", (_e, code, desc) => {
    if (code !== -3) console.error("Load failed:", code, desc);
  });
}

function createTray() {
  try {
    const iconPath = path.join(APP_DIR, "tray.png");
    if (!fs.existsSync(iconPath)) return;
    const icon = nativeImage.createFromPath(iconPath);
    tray = new Tray(icon);
    tray.setToolTip("Status Window — Anime Fitness Coach");
    const menu = Menu.buildFromTemplate([
      { label: "Open Status Window", click: () => { if (mainWindow) { mainWindow.show(); mainWindow.focus(); } else createWindow(); } },
      { label: "Hide to tray", click: () => { if (mainWindow) mainWindow.hide(); } },
      { label: "Quit", click: () => { app.quitting = true; app.quit(); } }
    ]);
    tray.setContextMenu(menu);
    tray.on("click", () => { if (mainWindow) { mainWindow.show(); mainWindow.focus(); } else createWindow(); });
  } catch (e) {
    console.warn("Tray setup skipped:", e.message);
  }
}

app.on("window-all-closed", () => {
  if (process.platform !== "win32") app.quit();
});
app.on("activate", () => {
  if (mainWindow) mainWindow.show();
  else createWindow();
});
app.on("before-quit", () => { app.quitting = true; });

const { ipcMain } = require("electron");
ipcMain.handle("open-external", async (_event, url) => {
  if (typeof url === "string" && /^https?:\/\//.test(url)) {
    await shell.openExternal(url);
    return true;
  }
  return false;
});

app.whenReady().then(() => {
  app.setName("Status Window");
  registerAppScheme();
  createWindow();
  if (process.platform === "win32") createTray();
  globalShortcut.register("Control+Shift+I", () => {
    if (mainWindow) mainWindow.webContents.toggleDevTools();
  });
});

app.on("web-contents-created", (_event, contents) => {
  contents.on("will-attach-webview", (e) => e.preventDefault());
});
