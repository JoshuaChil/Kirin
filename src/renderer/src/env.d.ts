/// <reference types="vite/client" />

import {KirinAPI} from '../preload/kirin'


interface ImportMetaEnv {
  readonly MAIN_VITE_GEMINI_API_KEY: string
}

declare global {
  interface Window {
    api: KirinAPI
  }
}