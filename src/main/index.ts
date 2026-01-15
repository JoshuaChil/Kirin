import { app, BrowserWindow, globalShortcut,  ipcMain, desktopCapturer } from 'electron'
import { join } from 'path'
import { existsSync } from 'fs'
import { IPC_CHANNELS } from '../shared/contract'
import { GeminiAIProvider } from './lib/ai/gemini'

console.log("DEBUG: All Env Vars:", import.meta.env);
let mainWindow: BrowserWindow

if (process.platform === 'win32') {
  try {
    app.setAppUserModelId('com.electron.app')
  } catch (e) {
  }
}

const resourcesDir = join(__dirname, '../../resources')
const preferredIcon = process.platform === 'win32' ? 'icon.ico' : 'kirin_logo.png'
const iconPath = existsSync(join(resourcesDir, preferredIcon))
  ? join(resourcesDir, preferredIcon)
  : join(resourcesDir, 'icon.png')
const apiKey = (import.meta.env as any)['MAIN_VITE_GEMINI_API_KEY'];
const aiProvider = new GeminiAIProvider(apiKey);
console.log("API KEY CHECK:", (import.meta.env as any)['MAIN_VITE_GEMINI_API_KEY'] ? "Key Found" : "Key MISSING");

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 450,
    height: 550,
    show: false,
    autoHideMenuBar: true,
    hasShadow: false,
    backgroundColor: '#00000000',
    frame: false,       
    transparent: true,   
    alwaysOnTop: true,   
    // Window/taskbar/tab icon (use platform-specific or fallback)
    icon: iconPath,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  // Load renderer: dev server URL when available, otherwise load built index.html
  const devUrl = process.env.ELECTRON_VITE_DEV_SERVER_URL || process.env.ELECTRON_RENDERER_URL
  if (devUrl) {
    mainWindow.loadURL(devUrl)
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })
}


export function setupIPCHandlers() {
  
  ipcMain.handle(IPC_CHANNELS.CAPTURE_SCREEN, async () => {
    const win = BrowserWindow.getFocusedWindow();
    if (!win) return null;

    win.hide();
    await new Promise(resolve => setTimeout(resolve, 100));


    const sources = await desktopCapturer.getSources({
      types: ['screen'],
      thumbnailSize: { width: 1280, height: 720 }
    })
    
    if (sources.length === 0) throw new Error("No screens found")
    
    win.show();
    return sources[0].thumbnail.toDataURL()
  })

  ipcMain.handle(IPC_CHANNELS.ANALYZE_SCREEN, async (_event, image, prompt) => {
    console.log("Received analyzeScreen request with prompt:", prompt)
    const result = await aiProvider.analyzeScreen(image, prompt)
    console.log("AI Response:", result.text)
    return result
  })

  ipcMain.on('STREAM_ANALYZE', async (event, image, prompt) => {
    try {
      console.log("Starting stream for prompt:", prompt);
      
      // We call our new generator function
      const stream = aiProvider.streamAnalyzeScreen(image, prompt);

      for await (const chunk of stream) {
        // We "Push" each chunk to the renderer using event.sender.send
        event.sender.send('AI_CHUNK', chunk);
      }

      // Tell the UI we are finished
      event.sender.send('AI_STREAM_END');
      
    } catch (error) {
      console.error("Streaming error:", error);
      event.sender.send('AI_ERROR', "Failed to stream response");
    }
  });

}

app.whenReady().then(() => {
  
  setupIPCHandlers()

  createWindow()

  globalShortcut.register('Ctrl+Space', () => {
    if (mainWindow.isVisible()) {
      mainWindow.hide()
    } else {
      mainWindow.show()
      mainWindow.focus()
    }
  })
})


app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})

// Quit when all windows are closed, except on macOS
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// CLEANUP: Always unregister shortcuts when quitting to avoid OS bugs
app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})