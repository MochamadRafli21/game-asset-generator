import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export const geminiModel = genAI.getGenerativeModel({
  model: "gemini-2.0-flash",
});

export interface AssetDescription {
  name: string;
  type: string;
  description: string;
  specifications: {
    width: number;
    height: number;
    style: string;
    colorPalette: string[];
  };
  svgCode: string;
}

export interface AssetPackPlan {
  gameName: string;
  gameType: string;
  style: string;
  assets: AssetDescription[];
}

export async function generateAssetPack(
  prompt: string,
  gameType?: string,
  style?: string
): Promise<AssetPackPlan> {
  const systemPrompt = `You are a game asset designer. Given a game idea, generate a complete asset pack plan with SVG code for each asset.

Return a JSON object with this exact structure:
{
  "gameName": "string",
  "gameType": "platformer|rpg|puzzle|shooter|racing|card|board|other",
  "style": "pixel|flat|cartoon|realistic|minimalist",
  "assets": [
    {
      "name": "asset_name",
      "type": "character|enemy|item|background|ui|tile|prop|effect",
      "description": "what this asset is",
      "specifications": {
        "width": 64,
        "height": 64,
        "style": "the art style",
        "colorPalette": ["#hex1", "#hex2"]
      },
      "svgCode": "<svg>...</svg>"
    }
  ]
}

Generate between 6-12 assets that form a cohesive pack. Each SVG should be detailed and game-ready.
Include: main character, enemies/obstacles, collectibles/items, background elements, and UI elements.
Make the SVGs colorful, detailed, and visually consistent with each other.
IMPORTANT: Return ONLY valid JSON, no markdown formatting.`;

  const userPrompt = `Game idea: ${prompt}${gameType ? `\nGame type: ${gameType}` : ""}${style ? `\nArt style: ${style}` : ""}`;

  const result = await geminiModel.generateContent([systemPrompt, userPrompt]);
  const response = result.response;
  const text = response.text();

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Failed to parse asset pack from AI response");
  }

  const assetPack: AssetPackPlan = JSON.parse(jsonMatch[0]);
  return assetPack;
}
