"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import type { AssetPackPlan } from "@/lib/gemini";

interface AssetPreviewProps {
  assetPack: AssetPackPlan;
  generationId: string;
}

export function AssetPreview({ assetPack, generationId }: AssetPreviewProps) {
  const handleDownload = async () => {
    try {
      const res = await fetch(`/api/download/${generationId}`);
      if (!res.ok) throw new Error("Download failed");

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${assetPack.gameName.replace(/[^a-zA-Z0-9]/g, "_")}_assets.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
      toast.success("Download started!");
    } catch {
      toast.error("Failed to download assets");
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{assetPack.gameName}</CardTitle>
            <CardDescription>
              {assetPack.assets.length} assets generated
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="capitalize">
              {assetPack.gameType}
            </Badge>
            <Badge variant="outline" className="capitalize">
              {assetPack.style}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {assetPack.assets.map((asset, index) => (
            <div
              key={index}
              className="flex flex-col items-center gap-2 rounded-lg border p-3"
            >
              <div
                className="flex h-24 w-24 items-center justify-center overflow-hidden rounded bg-muted"
                dangerouslySetInnerHTML={{ __html: asset.svgCode }}
              />
              <div className="text-center">
                <p className="text-xs font-medium truncate max-w-[120px]">
                  {asset.name}
                </p>
                <Badge variant="outline" className="text-[10px] capitalize">
                  {asset.type}
                </Badge>
              </div>
            </div>
          ))}
        </div>

        <Button onClick={handleDownload} className="w-full" size="lg">
          <svg
            className="mr-2 h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          Download Asset Pack (.zip)
        </Button>
      </CardContent>
    </Card>
  );
}
