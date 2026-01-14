import { contextBridge, ipcRenderer } from 'electron'
import { IPC_CHANNELS } from '../shared/contract'

contextBridge.exposeInMainWorld('api', {
  takeScreenshot: () => ipcRenderer.invoke(IPC_CHANNELS.CAPTURE_SCREEN),
  analyzeScreen: (imageData: string, prompt: string) => ipcRenderer.invoke(IPC_CHANNELS.ANALYZE_SCREEN, imageData, prompt)
})