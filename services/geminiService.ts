import { GoogleGenAI } from "@google/genai";

export const expandDescription = async (shortText: string): Promise<string> => {
  if (!shortText || shortText.trim().length === 0) return "";

  try {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
        console.warn("No API Key found for Gemini");
        return shortText; // Fallback
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash-exp',
      contents: `You are an assistant for a voting technology company called BallotBase. 
      Rewrite the following short service name into a professional, concise line-item description for an invoice (max 15 words).
      
      Input: "${shortText}"`,
    });

    return response.text?.trim() || shortText;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return shortText; // Graceful fallback
  }
};