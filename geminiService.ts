
import { GoogleGenAI, Type } from "@google/genai";
import { MaterialType, ScanResult } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeRecyclable = async (base64Image: string): Promise<ScanResult> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image,
            },
          },
          {
            text: "Analyze this object for recycling. Identify the material type and the specific company or brand (e.g., Coca-Cola, Pepsi, Bisleri, etc.). If no brand label is visible or identifiable, provide a descriptive default identity based on its form (e.g., 'Unbranded Plastic Bottle'). Calculate a recyclability score (0-100) and estimated weight in grams. ASSIGN A FIXED REWARD OF 2 ECO-COINS PER INDIVIDUAL ITEM DETECTED (e.g., 1 bottle = 2 coins, 1 can = 2 coins).",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            material: {
              type: Type.STRING,
              enum: Object.values(MaterialType),
              description: "The primary material detected.",
            },
            brand: {
              type: Type.STRING,
              description: "The identified company, brand name, or descriptive default identity if no label is present.",
            },
            score: {
              type: Type.NUMBER,
              description: "Recyclability quality score from 0 to 100.",
            },
            weightEst: {
              type: Type.NUMBER,
              description: "Estimated weight in grams.",
            },
            coins: {
              type: Type.NUMBER,
              description: "The Eco-coin reward. Must be exactly 2 coins per bottle/item.",
            },
            confidence: {
              type: Type.NUMBER,
              description: "Confidence level of identification 0.0-1.0",
            }
          },
          required: ["material", "brand", "score", "weightEst", "coins", "confidence"],
        },
      },
    });

    const result = JSON.parse(response.text || "{}");
    // Ensure the 2 coin rule is strictly followed regardless of AI variance
    if (result.coins !== 2 && result.material !== MaterialType.UNKNOWN) {
      result.coins = 2;
    }
    return result as ScanResult;
  } catch (error) {
    console.error("Gemini Scan Error:", error);
    // Fallback logic for demo/offline
    return {
      material: MaterialType.UNKNOWN,
      brand: 'Unidentified Object',
      score: 0,
      coins: 0,
      weightEst: 0,
      confidence: 0,
    };
  }
};
