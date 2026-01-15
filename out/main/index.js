"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const electron = require("electron");
const path = require("path");
const fs = require("fs");
const generativeAi = require("@google/generative-ai");
const IPC_CHANNELS = {
  CAPTURE_SCREEN: "kirin:capture-screen",
  ANALYZE_SCREEN: "kirin:analyze-screen"
};
const SYSTEM_PROMPT = `
You are Kirin, a helpful AI desktop assistant.
Your answers must be:
1. Concise (max 3 sentences unless asked for more).
2. Use clear Markdown for formatting.
3. Focused ONLY on what is visible in the provided image.
`;
class GeminiAIProvider {
  genAI;
  constructor(apiKey2) {
    this.genAI = new generativeAi.GoogleGenerativeAI(apiKey2);
  }
  async *streamAnalyzeScreen(image, prompt) {
    const model = this.genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: SYSTEM_PROMPT
    });
    const imagePart = {
      inlineData: {
        data: image.split(",")[1],
        mimeType: "image/png"
      }
    };
    const result = await model.generateContentStream([prompt, imagePart]);
    for await (const chunk of result.stream) {
      const chunkText = chunk.text();
      if (chunkText) {
        yield chunkText;
      }
    }
  }
  async analyzeScreen(image, prompt) {
    try {
      const model = this.genAI.getGenerativeModel(
        {
          model: "gemini-2.5-flash",
          systemInstruction: SYSTEM_PROMPT
        }
      );
      const base64Data = image.split(",")[1];
      const result = await model.generateContent([
        prompt,
        {
          inlineData: {
            data: base64Data,
            mimeType: "image/png"
          }
        }
      ]);
      const response = await result.response;
      const text = response.text();
      return {
        text,
        success: true
      };
    } catch (error) {
      console.error("Gemini Error:", error);
      return {
        text: "",
        success: false,
        error: error.message || "An unknown error occurred with Gemini"
      };
    }
  }
}
const __vite_import_meta_env__ = { "BASE_URL": "/", "DEV": true, "MAIN_VITE_GEMINI_API_KEY": "AIzaSyDoRPig48fS0cAMM_bVpaP8ZoCQ_XW4Sbo", "MODE": "development", "PROD": false, "SSR": true };
console.log("DEBUG: All Env Vars:", __vite_import_meta_env__);
let mainWindow;
if (process.platform === "win32") {
  try {
    electron.app.setAppUserModelId("com.electron.app");
  } catch (e) {
  }
}
const resourcesDir = path.join(__dirname, "../../resources");
const preferredIcon = process.platform === "win32" ? "icon.ico" : "kirin_logo.png";
const iconPath = fs.existsSync(path.join(resourcesDir, preferredIcon)) ? path.join(resourcesDir, preferredIcon) : path.join(resourcesDir, "icon.png");
const apiKey = "AIzaSyDoRPig48fS0cAMM_bVpaP8ZoCQ_XW4Sbo";
const aiProvider = new GeminiAIProvider(apiKey);
console.log("API KEY CHECK:", "Key Found");
function createWindow() {
  mainWindow = new electron.BrowserWindow({
    width: 450,
    height: 550,
    show: false,
    autoHideMenuBar: true,
    hasShadow: false,
    backgroundColor: "#00000000",
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    // Window/taskbar/tab icon (use platform-specific or fallback)
    icon: iconPath,
    webPreferences: {
      preload: path.join(__dirname, "../preload/index.js"),
      sandbox: false
    }
  });
  const devUrl = process.env.ELECTRON_VITE_DEV_SERVER_URL || process.env.ELECTRON_RENDERER_URL;
  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));
  }
  mainWindow.on("ready-to-show", () => {
    mainWindow.show();
  });
}
function setupIPCHandlers() {
  electron.ipcMain.handle(IPC_CHANNELS.CAPTURE_SCREEN, async () => {
    const win = electron.BrowserWindow.getFocusedWindow();
    if (!win) return null;
    win.hide();
    await new Promise((resolve) => setTimeout(resolve, 100));
    const sources = await electron.desktopCapturer.getSources({
      types: ["screen"],
      thumbnailSize: { width: 1280, height: 720 }
    });
    if (sources.length === 0) throw new Error("No screens found");
    win.show();
    return sources[0].thumbnail.toDataURL();
  });
  electron.ipcMain.handle(IPC_CHANNELS.ANALYZE_SCREEN, async (_event, image, prompt) => {
    console.log("Received analyzeScreen request with prompt:", prompt);
    const result = await aiProvider.analyzeScreen(image, prompt);
    console.log("AI Response:", result.text);
    return result;
  });
  electron.ipcMain.on("STREAM_ANALYZE", async (event, image, prompt) => {
    try {
      console.log("Starting stream for prompt:", prompt);
      const stream = aiProvider.streamAnalyzeScreen(image, prompt);
      for await (const chunk of stream) {
        event.sender.send("AI_CHUNK", chunk);
      }
      event.sender.send("AI_STREAM_END");
    } catch (error) {
      console.error("Streaming error:", error);
      event.sender.send("AI_ERROR", "Failed to stream response");
    }
  });
}
electron.app.whenReady().then(() => {
  setupIPCHandlers();
  createWindow();
  electron.globalShortcut.register("Ctrl+Space", () => {
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
      mainWindow.focus();
    }
  });
});
electron.app.on("activate", () => {
  if (electron.BrowserWindow.getAllWindows().length === 0) createWindow();
});
electron.app.on("window-all-closed", () => {
  if (process.platform !== "darwin") electron.app.quit();
});
electron.app.on("will-quit", () => {
  electron.globalShortcut.unregisterAll();
});
exports.setupIPCHandlers = setupIPCHandlers;
