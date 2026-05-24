import { db } from "@/db";
import { clothingItems } from "@/db/schema";
import { desc } from "drizzle-orm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { WardrobeView } from "./WardrobeView";

export const dynamic = "force-dynamic";

export default async function WardrobePage() {
  const items = await db.select().from(clothingItems).orderBy(desc(clothingItems.id));

  return (
    <main className="min-h-screen py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/"
            className="p-2 hover:bg-muted rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold">My Wardrobe</h1>
            <p className="text-subtle">{items.length} items</p>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="border border-border rounded-lg p-12 text-center bg-muted/50 hover:border-accent transition-colors">
            <p className="text-subtle mb-4">No clothing items yet</p>
            <Link
              href="/upload"
              className="inline-block bg-accent hover:opacity-90 text-white font-semibold py-3 px-6 rounded-lg transition-opacity"
            >
              Add Your First Item
            </Link>
          </div>
        ) : (
          <WardrobeView items={items} />
        )}
      </div>
    </main>
  );
}
