import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { generations } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import JSZip from "jszip";
import { AssetPackPlan } from "@/lib/gemini";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const [generation] = await db
      .select()
      .from(generations)
      .where(
        and(eq(generations.id, id), eq(generations.userId, session.user.id))
      );

    if (!generation) {
      return NextResponse.json(
        { error: "Generation not found" },
        { status: 404 }
      );
    }

    const assetPack = generation.assets as AssetPackPlan;
    if (!assetPack?.assets) {
      return NextResponse.json(
        { error: "No assets found" },
        { status: 404 }
      );
    }

    const zip = new JSZip();

    const manifest = {
      gameName: assetPack.gameName,
      gameType: assetPack.gameType,
      style: assetPack.style,
      assets: assetPack.assets.map((a) => ({
        name: a.name,
        type: a.type,
        file: `${a.name}.svg`,
        width: a.specifications.width,
        height: a.specifications.height,
      })),
    };

    zip.file("manifest.json", JSON.stringify(manifest, null, 2));

    for (const asset of assetPack.assets) {
      const fileName = `${asset.name}.svg`;
      zip.file(fileName, asset.svgCode);
    }

    const zipBuffer = await zip.generateAsync({ type: "uint8array" });

    return new NextResponse(zipBuffer as unknown as BodyInit, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${assetPack.gameName.replace(/[^a-zA-Z0-9]/g, "_")}_assets.zip"`,
      },
    });
  } catch (error) {
    console.error("Download error:", error);
    return NextResponse.json(
      { error: "Failed to create download" },
      { status: 500 }
    );
  }
}
