import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen py-12 px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="border border-border rounded-lg p-8 bg-muted/50 hover:border-accent transition-colors">
          <h1 className="text-4xl font-bold mb-2">Wardrober</h1>
          <p className="text-lg text-subtle mb-6">
            Virtual wardrobe and outfit management
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link
              href="/upload"
              className="border border-border bg-accent text-white font-semibold py-3 px-6 rounded-lg transition-all hover:opacity-90 text-center"
            >
              Add Clothing Item
            </Link>
            <Link
              href="/wardrobe"
              className="border border-border bg-muted hover:border-accent font-semibold py-3 px-6 rounded-lg transition-colors text-center"
            >
              View Wardrobe
            </Link>
            <Link
              href="/outfits"
              className="border border-border bg-muted hover:border-accent font-semibold py-3 px-6 rounded-lg transition-colors text-center"
            >
              Generate Outfits
            </Link>
          </div>
        </div>

        <div className="border border-border rounded-lg p-8 bg-muted/50 hover:border-accent transition-colors">
          <h2 className="text-2xl font-bold mb-4">
            Getting Started
          </h2>
          <ol className="list-decimal list-inside space-y-2 text-subtle">
            <li>Install dependencies and run <code className="bg-muted px-2 py-1 rounded text-sm">npm run db:push</code></li>
            <li>Set <code className="bg-muted px-2 py-1 rounded text-sm">OPENAI_API_KEY</code> in <code className="bg-muted px-2 py-1 rounded text-sm">.env.local</code></li>
            <li>Click "Add Clothing Item" to start cataloging your wardrobe</li>
            <li>Upload photos and let AI analyze your clothing automatically</li>
            <li>Generate outfit combinations using color theory and layer matching</li>
          </ol>
        </div>
      </div>
    </main>
  );
}
