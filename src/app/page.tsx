import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navbar";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <section className="container mx-auto flex flex-col items-center justify-center gap-8 px-4 py-24 text-center">
          <div className="flex flex-col gap-4">
            <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
              Generate Game Assets
              <br />
              <span className="text-primary">With AI</span>
            </h1>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
              Describe your game idea and get a complete asset pack — characters,
              items, backgrounds, UI elements — all in one downloadable file.
            </p>
          </div>

          <div className="flex gap-4">
            <Link href="/generate">
              <Button size="lg" className="text-lg px-8">
                Start Generating
              </Button>
            </Link>
            <Link href="/register">
              <Button size="lg" variant="outline" className="text-lg px-8">
                Create Account
              </Button>
            </Link>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3">
            <div className="flex flex-col items-center gap-3 rounded-lg border p-6">
              <div className="rounded-full bg-primary/10 p-3">
                <svg className="h-6 w-6 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold">AI-Powered</h3>
              <p className="text-sm text-muted-foreground">
                Powered by Google Gemini to generate cohesive, game-ready assets
              </p>
            </div>
            <div className="flex flex-col items-center gap-3 rounded-lg border p-6">
              <div className="rounded-full bg-primary/10 p-3">
                <svg className="h-6 w-6 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold">One-Click Download</h3>
              <p className="text-sm text-muted-foreground">
                Get all your assets bundled in a single ZIP file with a manifest
              </p>
            </div>
            <div className="flex flex-col items-center gap-3 rounded-lg border p-6">
              <div className="rounded-full bg-primary/10 p-3">
                <svg className="h-6 w-6 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                  <line x1="8" y1="21" x2="16" y2="21" />
                  <line x1="12" y1="17" x2="12" y2="21" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold">Complete Packs</h3>
              <p className="text-sm text-muted-foreground">
                Characters, enemies, items, backgrounds, and UI — everything you need
              </p>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
