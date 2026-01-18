
export const IPC_CHANNELS = {
  CAPTURE_SCREEN: 'kirin:capture-screen',
  ANALYZE_SCREEN: 'kirin:analyze-screen',
  SETWINDOW: 'kirin:set-window',
} as const;

export interface AIResponse {
  text: string;
  success: boolean;
  error?: string;
}

export interface KirinAPI {
  takeScreenshot: () => Promise<string>;
  analyzeScreen: (image: string, prompt: string) => Promise<AIResponse>;
  setWindow: () => Promise<void>;
}