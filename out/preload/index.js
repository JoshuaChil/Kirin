"use strict";
const electron = require("electron");
const IPC_CHANNELS = {
  CAPTURE_SCREEN: "kirin:capture-screen",
  ANALYZE_SCREEN: "kirin:analyze-screen"
};
electron.contextBridge.exposeInMainWorld("api", {
  takeScreenshot: () => electron.ipcRenderer.invoke(IPC_CHANNELS.CAPTURE_SCREEN),
  analyzeScreen: (imageData, prompt) => electron.ipcRenderer.invoke(IPC_CHANNELS.ANALYZE_SCREEN, imageData, prompt)
});
