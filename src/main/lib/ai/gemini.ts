import { GoogleGenerativeAI } from "@google/generative-ai";
import { AIProvider } from "./provider.js";
import { AIResponse } from "../../../shared/contract.js";


const SYSTEM_PROMPT = `
You are Kirin, a helpful AI desktop assistant.
Your answers must be:
1. Concise (max 3 sentences unless asked for more).
2. Use clear Markdown for formatting.
3. Focused ONLY on what is visible in the provided image.
`;

export class GeminiAIProvider implements AIProvider {
  
  private genAI: GoogleGenerativeAI;

  constructor(apiKey: string) {
      this.genAI = new GoogleGenerativeAI(apiKey);
  }

  async *streamAnalyzeScreen(image: string, prompt: string) {
    const model = this.genAI.getGenerativeModel({ model: "gemini-2.5-flash" , 
      systemInstruction: SYSTEM_PROMPT});

    const imagePart = {
      inlineData: {
        data: image.split(',')[1],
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

  async analyzeScreen(image: string, prompt: string): Promise<AIResponse> {
    try {
      const model = this.genAI.getGenerativeModel(
        {model: "gemini-2.5-flash",
          systemInstruction: SYSTEM_PROMPT
        });
      const base64Data = image.split(",")[1];
      const result = await model.generateContent([
        prompt,
        {
          inlineData: {
            data: base64Data,
            mimeType: "image/png",
          },
        }
      ]);


      const response = await result.response;
      const text = response.text();


      return {
        text: text,
        success: true,
      };

    } catch (error: any) {
      console.error("Gemini Error:", error);
      
      return {
        text: "",
        success: false,
        error: error.message || "An unknown error occurred with Gemini",
      };
    }
  }
}