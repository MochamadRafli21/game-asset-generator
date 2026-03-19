"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import type { AssetPackPlan } from "@/lib/gemini";

interface Generation {
  id: string;
  prompt: string;
  gameType: string | null;
  style: string | null;
  assets: AssetPackPlan | null;
  status: string;
  createdAt: string;
}

export default function HistoryPage() {
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ["generations"],
    queryFn: async (): Promise<{ generations: Generation[] }> => {
      const res = await fetch("/api/generations");
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
    enabled: !!session,
  });

  const handleDownload = async (id: string, gameName: string) => {
    try {
      const res = await fetch(`/api/download/${id}`);
      if (!res.ok) throw new Error("Download failed");

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${gameName.replace(/[^a-zA-Z0-9]/g, "_")}_assets.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
    } catch {
      toast.error("Failed to download assets");
    }
  };

  if (sessionStatus === "loading") {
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
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Generation History</h1>
              <p className="text-muted-foreground">
                View and download your previous asset packs
              </p>
            </div>
            <Button onClick={() => router.push("/generate")}>
              New Generation
            </Button>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <Skeleton className="h-6 w-48" />
                    <Skeleton className="h-4 w-96" />
                  </CardHeader>
                </Card>
              ))}
            </div>
          ) : data?.generations.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <p className="text-lg text-muted-foreground">
                  No generations yet
                </p>
                <Button
                  className="mt-4"
                  onClick={() => router.push("/generate")}
                >
                  Generate Your First Pack
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {data?.generations.map((gen) => (
                <Card key={gen.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">
                          {gen.assets
                            ? (gen.assets as AssetPackPlan).gameName
                            : "Generating..."}
                        </CardTitle>
                        <CardDescription className="line-clamp-2">
                          {gen.prompt}
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            gen.status === "completed"
                              ? "default"
                              : gen.status === "generating"
                                ? "secondary"
                                : "destructive"
                          }
                        >
                          {gen.status}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex gap-2">
                        {gen.gameType && (
                          <Badge variant="outline" className="capitalize">
                            {gen.gameType}
                          </Badge>
                        )}
                        {gen.style && (
                          <Badge variant="outline" className="capitalize">
                            {gen.style}
                          </Badge>
                        )}
                        {gen.assets && (
                          <Badge variant="secondary">
                            {(gen.assets as AssetPackPlan).assets?.length || 0}{" "}
                            assets
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {new Date(gen.createdAt).toLocaleDateString()}
                        </span>
                        {gen.status === "completed" && gen.assets && (
                          <Button
                            size="sm"
                            onClick={() =>
                              handleDownload(
                                gen.id,
                                (gen.assets as AssetPackPlan).gameName
                              )
                            }
                          >
                            Download
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
