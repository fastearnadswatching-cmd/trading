import { GoogleGenAI } from "@google/genai";
import { Candle } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeMarket = async (symbol: string, currentPrice: number, candles: Candle[]) => {
  try {
    const recentData = candles.slice(-15).map(c => 
      `Time: ${c.time}, Close: ${c.close}`
    ).join('\n');

    const prompt = `
      You are an expert crypto technical analyst. 
      Analyze the following recent price data for ${symbol}.
      Current Price: ${currentPrice}
      
      Recent Data (last 15 intervals):
      ${recentData}

      Provide a concise 2-sentence summary of the trend (Bullish/Bearish/Neutral) and a key support/resistance level to watch. 
      Do not include financial advice disclaimer, just the technical analysis.
      Keep it professional and brief, like a trading terminal notification.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Gemini analysis failed", error);
    return "Market analysis currently unavailable.";
  }
};