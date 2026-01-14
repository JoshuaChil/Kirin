import { AIResponse } from "../../../shared/contract";

export interface AIProvider {
  analyzeScreen(image: string, prompt: string): Promise<AIResponse>;
}