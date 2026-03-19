import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { generations } from "@/lib/db/schema";
import { generateAssetPack } from "@/lib/gemini";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { prompt, gameType, style } = await request.json();

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    const [generation] = await db
      .insert(generations)
      .values({
        userId: session.user.id,
        prompt,
        gameType: gameType || null,
        style: style || null,
        status: "generating",
      })
      .returning();

    const assetPack = await generateAssetPack(prompt, gameType, style);

    const [updated] = await db
      .update(generations)
      .set({
        assets: assetPack,
        status: "completed",
      })
      .where(eq(generations.id, generation.id))
      .returning();

    return NextResponse.json({ generation: updated, assetPack });
  } catch (error) {
    console.error("Generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate assets" },
      { status: 500 }
    );
  }
}
