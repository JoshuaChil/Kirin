/**
 * This is our "API Documentation" in code.
 * By using an interface, we ensure that if we change a name here,
 * TypeScript will throw errors in both Main and Renderer until fixed.
 */
export const IPC_CHANNELS = {
  CAPTURE_SCREEN: 'kirin:capture-screen',
  ANALYZE_SCREEN: 'kirin:analyze-screen'
} as const;

// 2. The definition of the data that will travel over the bridge
export interface AIResponse {
  text: string;
  success: boolean;
  error?: string;
}

// 3. The "Menu" of functions available to the React UI
export interface KirinAPI {
  takeScreenshot: () => Promise<string>;
  analyzeScreen: (image: string, prompt: string) => Promise<AIResponse>;
}