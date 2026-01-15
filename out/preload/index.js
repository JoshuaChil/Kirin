"use strict";
const electron = require("electron");
const IPC_CHANNELS = {
  CAPTURE_SCREEN: "kirin:capture-screen",
  ANALYZE_SCREEN: "kirin:analyze-screen"
};
electron.contextBridge.exposeInMainWorld("api", {
  takeScreenshot: () => electron.ipcRenderer.invoke(IPC_CHANNELS.CAPTURE_SCREEN),
  analyzeScreen: (imageData, prompt) => electron.ipcRenderer.invoke(IPC_CHANNELS.ANALYZE_SCREEN, imageData, prompt),
  startStream: (image, prompt) => electron.ipcRenderer.send("STREAM_ANALYZE", image, prompt),
  onAiToken: (callback) => {
    const subscription = (_event, token) => callback(token);
    electron.ipcRenderer.on("AI_CHUNK", subscription);
    return () => electron.ipcRenderer.removeListener("AI_CHUNK", subscription);
  },
  onStreamEnd: (callback) => electron.ipcRenderer.once("AI_STREAM_END", callback)
});
