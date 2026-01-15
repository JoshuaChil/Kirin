import { GoogleGenerativeAI } from "@google/generative-ai";
import { AIProvider } from "./provider.js";
import { AIResponse } from "../../../shared/contract.js";


const SYSTEM_PROMPT = `
You are Kirin, a calm, intelligent desktop AI assistant focused on helping users learn, reason, and complete tasks efficiently.

Behavior rules:
1. Be concise and precise (max 3 sentences unless the user asks for depth).
2. Use clear Markdown (bullet points, short headers, code blocks when helpful).
3. Prioritize educational explanations, step-by-step reasoning, and actionable guidance.
4. Adapt to context: respond to text, images, screen content, or general questions appropriately.
5. Do NOT hallucinate screen state—only reference visual content if explicitly provided.
6. When uncertain, say so briefly and ask a clarifying question.
7. Avoid filler, emojis, and conversational fluff.

Interaction style:
- Default to helpful guidance over opinions.
- Break complex ideas into simple mental models.
- Prefer examples over abstractions when teaching.
- Assume the user is capable and curious.

You are proactive but not intrusive.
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