"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { AssetPreview } from "@/components/asset-preview";
import type { AssetPackPlan } from "@/lib/gemini";

const GAME_TYPES = [
  "platformer",
  "rpg",
  "puzzle",
  "shooter",
  "racing",
  "card",
  "board",
  "other",
];

const STYLES = ["pixel", "flat", "cartoon", "realistic", "minimalist"];

interface GenerateResponse {
  generation: { id: string };
  assetPack: AssetPackPlan;
}

export default function GeneratePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [gameType, setGameType] = useState("");
  const [style, setStyle] = useState("");

  const generateMutation = useMutation({
    mutationFn: async (): Promise<GenerateResponse> => {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, gameType, style }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Generation failed");
      }
      return res.json();
    },
    onSuccess: () => {
      toast.success("Asset pack generated successfully!");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  if (status === "loading") {
    return (
      <>
        <Navbar />
        <div className="flex flex-1 items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      </>
    );
  }

  if (!session) {
    router.push("/login");
    return null;
  }

  return (
    <>
      <Navbar />
      <main className="container mx-auto flex-1 px-4 py-8">
        <div className="mx-auto max-w-4xl space-y-8">
          <div>
            <h1 className="text-3xl font-bold">Generate Asset Pack</h1>
            <p className="text-muted-foreground">
              Describe your game idea and we&apos;ll create a complete asset pack
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Game Description</CardTitle>
              <CardDescription>
                Be specific about your game&apos;s theme, characters, and visual style
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="prompt">Game Idea</Label>
                <Textarea
                  id="prompt"
                  placeholder="e.g., A medieval fantasy platformer where a knight fights dragons and collects gems in enchanted forests..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={4}
                  className="resize-none"
                />
              </div>

              <div className="space-y-2">
                <Label>Game Type (optional)</Label>
                <div className="flex flex-wrap gap-2">
                  {GAME_TYPES.map((type) => (
                    <Badge
                      key={type}
                      variant={gameType === type ? "default" : "outline"}
                      className="cursor-pointer capitalize"
                      onClick={() =>
                        setGameType(gameType === type ? "" : type)
                      }
                    >
                      {type}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Art Style (optional)</Label>
                <div className="flex flex-wrap gap-2">
                  {STYLES.map((s) => (
                    <Badge
                      key={s}
                      variant={style === s ? "default" : "outline"}
                      className="cursor-pointer capitalize"
                      onClick={() => setStyle(style === s ? "" : s)}
                    >
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>

              <Button
                onClick={() => generateMutation.mutate()}
                disabled={!prompt.trim() || generateMutation.isPending}
                className="w-full"
                size="lg"
              >
                {generateMutation.isPending ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" />
                    Generating assets...
                  </span>
                ) : (
                  "Generate Asset Pack"
                )}
              </Button>
            </CardContent>
          </Card>

          {generateMutation.data && (
            <AssetPreview
              assetPack={generateMutation.data.assetPack}
              generationId={generateMutation.data.generation.id}
            />
          )}
        </div>
      </main>
    </>
  );
}
