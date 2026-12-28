const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("statusWindow", {
  platform: process.platform,
  version: require("../package.json").version,
  isPackaged: process.env.NODE_ENV !== "development",
  openExternal: (url) => ipcRenderer.invoke("open-external", url)
});
