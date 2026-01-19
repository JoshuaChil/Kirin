import { app, BrowserWindow, globalShortcut,  ipcMain, desktopCapturer, screen, shell, clipboard, nativeImage } from 'electron'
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
    width: 560,
    height: 620,
    show: false,
    autoHideMenuBar: true,
    hasShadow: false,
    backgroundColor: '#00000000',
    frame: false,       
    transparent: true,   
    alwaysOnTop: true,   
    icon: iconPath,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })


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
  ipcMain.on('SET_WINDOW_SIZE', (event, { width, height }) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (win) {
      // Set the content size (excludes window chrome) so the renderer content
      // matches the requested dimensions exactly.
      win.setContentSize(width, height, true);

      // Ensure the window remains within the display work area (taskbar may
      // change the workArea when collapsed/expanded). If the window would
      // extend past the work area, move it up so content stays clickable.
      try {
        const display = screen.getDisplayMatching(win.getBounds());
        const workArea = display.workArea; // { x, y, width, height }
        const newBounds = win.getBounds();
        let newX = newBounds.x;
        let newY = newBounds.y;

        const bottom = newY + newBounds.height;
        const workBottom = workArea.y + workArea.height;
        if (bottom > workBottom) {
          newY = Math.max(workArea.y, workBottom - newBounds.height);
          win.setPosition(newX, newY, true);
        }
      } catch (err) {
        console.warn('Failed to clamp window to work area:', err);
      }
    }
  });
  ipcMain.handle(IPC_CHANNELS.SETWINDOW, () => {})
  ipcMain.handle(IPC_CHANNELS.CAPTURE_SCREEN, async () => {
    const win = BrowserWindow.getFocusedWindow();
    if (!win) return null;
    win.hide();

    try {

      if (process.platform === 'win32') {

        try { clipboard.clear(); } catch (e) { }


        try { await shell.openExternal('ms-screenclip:'); } catch (e) { }

        const start = Date.now();
        const timeout = 20000;
        let img = nativeImage.createEmpty();
        while (Date.now() - start < timeout) {
          await new Promise(r => setTimeout(r, 300));
          try { img = clipboard.readImage(); } catch (e) { img = nativeImage.createEmpty(); }
          if (!img.isEmpty()) {
            win.show();
            return img.toDataURL();
          }
        }
      }

      await new Promise(resolve => setTimeout(resolve, 100));
      const sources = await desktopCapturer.getSources({
        types: ['screen'],
        thumbnailSize: { width: 1280, height: 720 }
      });
      if (sources.length === 0) throw new Error("No screens found");
      return sources[0].thumbnail.toDataURL();
    } finally {
      try { win.show(); } catch (e) {}
    }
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
      

      const stream = aiProvider.streamAnalyzeScreen(image, prompt);

      for await (const chunk of stream) {
        event.sender.send('AI_CHUNK', chunk);
      }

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

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})