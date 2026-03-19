import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export const geminiModel = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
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
  const styleInstructions: Record<string, string> = {
    pixel: `MANDATORY STYLE: Pixel art. All SVGs MUST use a grid-based pixel art style with small rectangular elements (rects) to simulate pixels. No smooth curves or gradients. Use sharp edges, limited color palettes (8-16 colors), and blocky shapes typical of retro 8-bit/16-bit games. Every shape must look like it was drawn on a pixel grid.`,
    flat: `MANDATORY STYLE: Flat design. All SVGs MUST use flat colors with no gradients, shadows, or 3D effects. Use bold solid fills, clean geometric shapes, and minimal detail. Think modern UI/vector illustration style.`,
    cartoon: `MANDATORY STYLE: Cartoon style. All SVGs MUST use bold outlines (stroke-width 2-4), vibrant exaggerated colors, rounded shapes, and playful proportions. Include expressive features and dynamic poses.`,
    realistic: `MANDATORY STYLE: Realistic style. All SVGs MUST use gradients, shadows, highlights, and detailed shading to create depth and realism. Use natural proportions and complex color palettes.`,
    minimalist: `MANDATORY STYLE: Minimalist style. All SVGs MUST use extremely simple shapes, very few colors (2-4), thin lines, and lots of negative space. Less is more — strip everything to its essential form.`,
  };

  const selectedStyle = style && styleInstructions[style] ? styleInstructions[style] : "";

  const systemPrompt = `You are a game asset designer. Given a game idea, generate a complete asset pack plan with SVG code for each asset.

${selectedStyle}

Return a JSON object with this exact structure:
{
  "gameName": "string",
  "gameType": "platformer|rpg|puzzle|shooter|racing|card|board|other",
  "style": "${style || "pixel|flat|cartoon|realistic|minimalist"}",
  "assets": [
    {
      "name": "asset_name",
      "type": "character|enemy|item|background|ui|tile|prop|effect",
      "description": "what this asset is",
      "specifications": {
        "width": 64,
        "height": 64,
        "style": "${style || "the art style"}",
        "colorPalette": ["#hex1", "#hex2"]
      },
      "svgCode": "<svg>...</svg>"
    }
  ]
}

Generate between 6-12 assets that form a cohesive pack. Each SVG should be detailed and game-ready.
Include: main character, enemies/obstacles, collectibles/items, background elements, and UI elements.
Make the SVGs colorful, detailed, and visually consistent with each other.${style ? `\nCRITICAL: You MUST strictly follow the ${style} art style for EVERY asset. Do NOT deviate from this style.` : ""}
IMPORTANT: Return ONLY valid JSON, no markdown formatting.`;

  const userPrompt = `Game idea: ${prompt}${gameType ? `\nGame type: ${gameType}` : ""}${style ? `\nREQUIRED art style (do not ignore): ${style}` : ""}`;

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
