import { contextBridge, ipcRenderer } from 'electron'
import { IPC_CHANNELS } from '../shared/contract'

contextBridge.exposeInMainWorld('api', {
  takeScreenshot: () => ipcRenderer.invoke(IPC_CHANNELS.CAPTURE_SCREEN),
  analyzeScreen: (imageData: string, prompt: string) => ipcRenderer.invoke(IPC_CHANNELS.ANALYZE_SCREEN, imageData, prompt),
  startStream: (image: string, prompt: string) => 
    ipcRenderer.send('STREAM_ANALYZE', image, prompt),

  onAiToken: (callback: (token: string) => void) => {
    const subscription = (_event: any, token: string) => callback(token);
    ipcRenderer.on('AI_CHUNK', subscription);
    return () => ipcRenderer.removeListener('AI_CHUNK', subscription);
  },
  onStreamEnd: (callback: () => void) => 
    ipcRenderer.once('AI_STREAM_END', callback),
  setWindowSize: (width: number, height: number) => 
    ipcRenderer.send('SET_WINDOW_SIZE', { width, height })

})