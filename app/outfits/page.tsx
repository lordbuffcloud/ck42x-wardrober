"use client";

import { generateOutfitsAction } from "@/app/actions/generate-outfits";
import { markOutfitAsWorn } from "@/app/actions/availability";
import { Outfit } from "@/lib/generate-outfits-improved";
import {
  ArrowLeft,
  Sparkles,
  Thermometer,
  Loader2,
  Layers,
  MapPin,
  CheckCircle,
  Award,
} from "lucide-react";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function OutfitsPage() {
  const router = useRouter();
  const [weatherSuitability, setWeatherSuitability] = useState(5);
  const [style, setStyle] = useState("casual");
  const [maxOutfits, setMaxOutfits] = useState(5);
  const [isGenerating, setIsGenerating] = useState(false);
  const [outfits, setOutfits] = useState<Outfit[]>([]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);

    const generated = await generateOutfitsAction({
      weatherSuitability,
      style,
      maxOutfits,
      weatherTolerance: 2,
    });

    setOutfits(generated);
    setIsGenerating(false);
  };

  // Callback to update outfit state after marking as worn
  const handleOutfitMarkedAsWorn = (outfitId: string, markedItemIds: number[]) => {
    setOutfits((prevOutfits) => {
      return prevOutfits.map((outfit) => {
        if (outfit.id === outfitId) {
          // Create a new outfit object with updated item availability
          const updateItem = (item: any) => {
            if (!item || !markedItemIds.includes(item.id)) return item;
            const isShoe = item.category.toLowerCase().includes("shoe");
            const isAccessory = item.layerLevel === 0;
            if (isShoe || isAccessory) return item; // Don't change availability
            return { ...item, isAvailable: 0 };
          };

          return {
            ...outfit,
            base: updateItem(outfit.base),
            mid: updateItem(outfit.mid),
            outer: updateItem(outfit.outer),
            bottom: updateItem(outfit.bottom),
            coat: updateItem(outfit.coat),
          };
        }
        // Check if this outfit shares items with the marked outfit
        const allItems = [outfit.base, outfit.mid, outfit.outer, outfit.bottom, outfit.coat].filter(Boolean);
        const hasSharedItems = allItems.some((item) => item && markedItemIds.includes(item.id));

        if (hasSharedItems) {
          // Update shared items in this outfit too
          const updateItem = (item: any) => {
            if (!item || !markedItemIds.includes(item.id)) return item;
            const isShoe = item.category.toLowerCase().includes("shoe");
            const isAccessory = item.layerLevel === 0;
            if (isShoe || isAccessory) return item;
            return { ...item, isAvailable: 0 };
          };

          return {
            ...outfit,
            base: updateItem(outfit.base),
            mid: updateItem(outfit.mid),
            outer: updateItem(outfit.outer),
            bottom: updateItem(outfit.bottom),
            coat: updateItem(outfit.coat),
          };
        }

        return outfit;
      });
    });
  };

  return (
    <main className="min-h-screen py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/" className="p-2 hover:bg-muted rounded-lg transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold">
              Generate Outfits
            </h1>
            <p className="text-subtle">AI-powered outfit combinations</p>
          </div>
        </div>

        {/* Preferences Form */}
        <div className="border border-border rounded-lg p-6 md:p-8 mb-8 bg-muted/50 hover:border-accent transition-colors">
          <div className="flex items-center gap-3 mb-6">
            <Sparkles className="w-6 h-6 text-accent" />
            <div>
              <h2 className="text-xl font-bold">Preferences</h2>
              <p className="text-sm text-subtle">
                Set your style and weather preferences
              </p>
            </div>
          </div>

          <form onSubmit={handleGenerate} className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              {/* Weather Suitability */}
              <div>
                <label
                  htmlFor="weather"
                  className="block text-sm font-medium mb-2"
                >
                  <div className="flex items-center gap-2">
                    <Thermometer className="w-4 h-4 text-accent" />
                    Weather ({weatherSuitability}/10)
                  </div>
                </label>
                <input
                  type="range"
                  id="weather"
                  min="1"
                  max="10"
                  value={weatherSuitability}
                  onChange={(e) => setWeatherSuitability(Number(e.target.value))}
                  className="w-full h-2 bg-border rounded-lg appearance-none cursor-pointer accent-accent"
                />
                <div className="flex justify-between text-xs text-subtle mt-1">
                  <span>Hot (1)</span>
                  <span>Cold (10)</span>
                </div>
              </div>

              {/* Style */}
              <div>
                <label
                  htmlFor="style"
                  className="block text-sm font-medium mb-2"
                >
                  Style
                </label>
                <select
                  id="style"
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-accent transition-all outline-none bg-bg"
                >
                  <option value="casual">Casual</option>
                  <option value="formal">Formal</option>
                  <option value="sporty">Sporty</option>
                  <option value="business casual">Business Casual</option>
                  <option value="vintage">Vintage</option>
                  <option value="streetwear">Streetwear</option>
                </select>
              </div>

              {/* Max Outfits */}
              <div>
                <label
                  htmlFor="maxOutfits"
                  className="block text-sm font-medium mb-2"
                >
                  Number of Outfits
                </label>
                <input
                  type="number"
                  id="maxOutfits"
                  min="1"
                  max="20"
                  value={maxOutfits}
                  onChange={(e) => setMaxOutfits(Number(e.target.value))}
                  className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-accent focus:border-accent transition-all outline-none bg-bg"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isGenerating}
              className="w-full bg-accent hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-4 px-6 rounded-lg transition-all flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating Outfits...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Outfits
                </>
              )}
            </button>
          </form>
        </div>

        {/* Generated Outfits */}
        {outfits.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold mb-6">
              Generated Outfits ({outfits.length})
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {outfits.map((outfit) => (
                <OutfitCard
                  key={outfit.id}
                  outfit={outfit}
                  onOutfitMarkedAsWorn={handleOutfitMarkedAsWorn}
                />
              ))}
            </div>
          </div>
        )}

        {/* No Results */}
        {!isGenerating && outfits.length === 0 && (
          <div className="border border-border rounded-lg p-12 text-center bg-muted/50 hover:border-accent transition-colors">
            <Sparkles className="w-16 h-16 text-subtle mx-auto mb-4" />
            <p className="text-subtle mb-2">No outfits generated yet</p>
            <p className="text-sm text-subtle">
              Set your preferences and click "Generate Outfits" to get started
            </p>
          </div>
        )}

        {/* Info Box */}
        <div className="mt-8 p-4 border border-border rounded-lg bg-muted">
          <p className="text-sm text-subtle">
            <span className="font-semibold text-fg">How it works:</span> Our improved algorithm
            uses multiple seeding strategies (bottoms and statement pieces), validates color harmony,
            weather coherence, style compatibility, and pattern balance. Each outfit is scored
            from 0-100 based on 6 quality factors. Only outfits scoring 60+ are shown, sorted by quality.
          </p>
        </div>
      </div>
    </main>
  );
}

function OutfitCard({
  outfit,
  onOutfitMarkedAsWorn,
}: {
  outfit: Outfit;
  onOutfitMarkedAsWorn: (outfitId: string, markedItemIds: number[]) => void;
}) {
  const router = useRouter();
  const [isMarkingWorn, setIsMarkingWorn] = useState(false);

  const layers = [
    { item: outfit.base, label: "Base", layer: 0 },
    { item: outfit.mid, label: "Mid", layer: 1 },
    { item: outfit.outer, label: "Outer", layer: 2 },
    { item: outfit.bottom, label: "Bottom", layer: 3 },
    { item: outfit.coat, label: "Coat", layer: 4 },
  ].filter((l) => l.item !== undefined);

  // Check if any items in this outfit are unavailable
  const hasUnavailableItems = layers.some(
    (l) => l.item && l.item.isAvailable === false
  );

  // Check if this specific outfit was already worn (all items are unavailable)
  const allItemsUnavailable = layers.every(
    (l) => l.item && l.item.isAvailable === false
  );

  const handleMarkAsWorn = async () => {
    if (!confirm("Mark this outfit as worn? All items will be moved to laundry (shoes excluded).")) {
      return;
    }

    setIsMarkingWorn(true);

    try {
      const itemIds = layers.map((l) => l.item!.id);
      console.log("Marking items as worn:", itemIds);

      const result = await markOutfitAsWorn(itemIds);
      console.log("Mark as worn result:", result);

      if (result.success) {
        // Update the outfit state via parent callback
        onOutfitMarkedAsWorn(outfit.id, itemIds);

        // Refresh router to sync with database
        router.refresh();
        setIsMarkingWorn(false);
      } else {
        alert(result.error || "Failed to mark outfit as worn");
        setIsMarkingWorn(false);
      }
    } catch (error) {
      console.error("Error in handleMarkAsWorn:", error);
      alert("An error occurred while marking outfit as worn");
      setIsMarkingWorn(false);
    }
  };

  return (
    <div className={`border rounded-lg overflow-hidden transition-colors relative ${
      allItemsUnavailable
        ? "border-subtle bg-muted/30 opacity-60"
        : hasUnavailableItems
        ? "border-orange-500/50 bg-muted/50"
        : "border-border bg-muted/50 hover:border-accent"
    }`}>
      {/* Badge for outfit status */}
      {allItemsUnavailable && (
        <div className="absolute top-0 left-0 right-0 bg-subtle/90 text-bg text-xs font-bold py-1 px-3 text-center z-10">
          OUTFIT WORN - ALL ITEMS IN LAUNDRY
        </div>
      )}
      {hasUnavailableItems && !allItemsUnavailable && (
        <div className="absolute top-0 left-0 right-0 bg-orange-500/90 text-white text-xs font-bold py-1 px-3 text-center z-10">
          ⚠️ SOME ITEMS IN LAUNDRY
        </div>
      )}

      <div className={`p-4 ${allItemsUnavailable || hasUnavailableItems ? "pt-10" : ""} ${allItemsUnavailable ? "bg-subtle/20" : "bg-accent"}`}>
        <div className="flex items-center justify-between text-white">
          <div>
            <h3 className="font-bold text-lg capitalize">{outfit.style}</h3>
            <p className="text-sm opacity-90">
              {layers.length} piece{layers.length !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="text-right space-y-1">
            <div className="flex items-center gap-1 justify-end">
              <Thermometer className="w-4 h-4" />
              <span className="font-semibold">{outfit.averageWeather}/10</span>
            </div>
            {outfit.qualityScore && (
              <div className="flex items-center gap-1 justify-end">
                <Award className="w-4 h-4" />
                <span className="font-semibold">{outfit.qualityScore.total}/100</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {layers.map((layer) => {
          const itemInLaundry = layer.item && layer.item.isAvailable === false;

          return (
            <div
              key={`${outfit.id}-${layer.layer}`}
              className={`flex items-center gap-4 p-3 border rounded-lg relative ${
                itemInLaundry
                  ? "border-orange-500 bg-orange-50/50 dark:bg-orange-900/10"
                  : "border-border bg-bg"
              }`}
            >
              {itemInLaundry && (
                <div className="absolute top-1 right-1 text-[10px] font-bold text-orange-600 bg-orange-100 px-2 py-0.5 rounded">
                  IN LAUNDRY
                </div>
              )}

              <div className={`relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-white ${
                itemInLaundry ? "opacity-50" : ""
              }`}>
                {layer.item && (
                  <Image
                    src={layer.item.imagePath}
                    alt={layer.item.category}
                    fill
                    className="object-cover"
                  />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold text-subtle uppercase">
                    {layer.label}
                  </span>
                  <Layers className="w-3 h-3 text-subtle" />
                </div>
                {layer.item && (
                  <>
                    <h4 className="font-semibold capitalize truncate">
                      {layer.item.category}
                    </h4>
                    <div className="flex items-center gap-3 mt-1">
                      <div
                        className="w-5 h-5 rounded-full border-2 border-border"
                        style={{ backgroundColor: layer.item.colorHex }}
                      />
                      <div className="flex items-center gap-1 text-xs text-subtle">
                        <MapPin className="w-3 h-3" />
                        <span className="truncate">{layer.item.locationName}</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}

        {/* Mark as Worn Button */}
        <button
          onClick={handleMarkAsWorn}
          disabled={isMarkingWorn || allItemsUnavailable}
          className="w-full bg-accent hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-lg transition-all flex items-center justify-center gap-2"
          title={allItemsUnavailable ? "All items already in laundry" : ""}
        >
          {isMarkingWorn ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Marking as Worn...
            </>
          ) : allItemsUnavailable ? (
            <>
              <CheckCircle className="w-5 h-5" />
              Already Worn
            </>
          ) : (
            <>
              <CheckCircle className="w-5 h-5" />
              Mark as Worn (Send to Laundry)
            </>
          )}
        </button>
      </div>
    </div>
  );
}
