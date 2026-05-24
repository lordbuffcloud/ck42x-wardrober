import { ClothingItem } from "@/db/schema";
import { colorsMatchEnhanced } from "./color-theory";

/**
 * Filter preferences for outfit generation
 */
export interface OutfitPreferences {
  weatherSuitability: number; // Target weather rating (1-10)
  weatherTolerance?: number; // How much variance allowed (default: 2)
  style: string; // Preferred style (e.g., "casual", "formal")
  maxOutfits?: number; // Maximum number of outfits to generate (default: 10)
}

/**
 * An outfit consists of multiple layers
 */
export interface Outfit {
  id: string; // Unique identifier for the outfit
  bottom: ClothingItem; // Layer 3 - seed item
  base?: ClothingItem; // Layer 0 - base layer
  mid?: ClothingItem; // Layer 1 - mid layer
  outer?: ClothingItem; // Layer 2 - outer layer
  coat?: ClothingItem; // Layer 4 - outerwear/coat
  averageWeather: number; // Average weather suitability
  style: string; // Overall style
}

/**
 * Layer definitions for clothing items
 */
const LAYER_NAMES = {
  0: "base",
  1: "mid",
  2: "outer",
  3: "bottom",
  4: "coat",
} as const;

/**
 * Generate outfits from a list of clothing items
 *
 * Algorithm:
 * 1. Filter items by weather and style preferences
 * 2. Select Layer 3 (bottoms) as seeds
 * 3. For each bottom, find matching base (Layer 0) and mid/outer (Layers 1-2) using color theory
 * 4. Track used items to prevent reuse in the same batch
 * 5. Return array of complete outfits
 */
export function generateOutfits(
  items: ClothingItem[],
  preferences: OutfitPreferences
): Outfit[] {
  const {
    weatherSuitability,
    weatherTolerance = 2,
    style,
    maxOutfits = 10,
  } = preferences;

  const outfits: Outfit[] = [];
  const usedItems = new Set<number>(); // Blacklist for used item IDs

  // Step 1: Filter items by weather, style, and availability
  const minWeather = weatherSuitability - weatherTolerance;
  const maxWeather = weatherSuitability + weatherTolerance;

  const filteredItems = items.filter((item) => {
    return (
      item.isAvailable !== false && // Only include available items (skip items in laundry - handles both false and 0)
      item.weatherSuitability >= minWeather &&
      item.weatherSuitability <= maxWeather &&
      item.style.toLowerCase() === style.toLowerCase()
    );
  });

  // Organize items by layer
  const itemsByLayer: Record<number, ClothingItem[]> = {
    0: [], // base
    1: [], // mid
    2: [], // outer
    3: [], // bottom
    4: [], // coat
  };

  filteredItems.forEach((item) => {
    if (item.layerLevel >= 0 && item.layerLevel <= 4) {
      itemsByLayer[item.layerLevel].push(item);
    }
  });

  // Step 2: Use Layer 3 (bottoms) as seeds
  const bottoms = itemsByLayer[3];

  if (bottoms.length === 0) {
    return []; // No bottoms available
  }

  // Step 3: For each bottom, find matching items
  for (const bottom of bottoms) {
    if (outfits.length >= maxOutfits) {
      break; // Reached max outfits
    }

    if (usedItems.has(bottom.id)) {
      continue; // Bottom already used
    }

    // Find matching base layer (Layer 0)
    const matchingBase = findMatchingItem(
      itemsByLayer[0],
      bottom,
      usedItems
    );

    // Find matching mid layer (Layer 1)
    const matchingMid = findMatchingItem(
      itemsByLayer[1],
      bottom,
      usedItems
    );

    // Find matching outer layer (Layer 2)
    const matchingOuter = findMatchingItem(
      itemsByLayer[2],
      bottom,
      usedItems
    );

    // Find matching coat (Layer 4) - optional
    const matchingCoat = findMatchingItem(
      itemsByLayer[4],
      bottom,
      usedItems
    );

    // Create outfit if we have at least a base or mid layer
    if (matchingBase || matchingMid || matchingOuter) {
      const outfit: Outfit = {
        id: `outfit-${Date.now()}-${bottom.id}`,
        bottom,
        base: matchingBase,
        mid: matchingMid,
        outer: matchingOuter,
        coat: matchingCoat,
        averageWeather: calculateAverageWeather([
          bottom,
          matchingBase,
          matchingMid,
          matchingOuter,
          matchingCoat,
        ]),
        style: bottom.style,
      };

      // Mark all items as used
      usedItems.add(bottom.id);
      if (matchingBase) usedItems.add(matchingBase.id);
      if (matchingMid) usedItems.add(matchingMid.id);
      if (matchingOuter) usedItems.add(matchingOuter.id);
      if (matchingCoat) usedItems.add(matchingCoat.id);

      outfits.push(outfit);
    }
  }

  return outfits;
}

/**
 * Find a matching item from a layer that matches the seed item's color
 * Uses complementary or analogous color theory
 */
function findMatchingItem(
  layerItems: ClothingItem[],
  seedItem: ClothingItem,
  usedItems: Set<number>
): ClothingItem | undefined {
  for (const item of layerItems) {
    // Skip if already used
    if (usedItems.has(item.id)) {
      continue;
    }

    // Check if colors match using color theory
    if (colorsMatchEnhanced(item.colorHex, seedItem.colorHex)) {
      return item;
    }
  }

  return undefined;
}

/**
 * Calculate average weather suitability for an outfit
 */
function calculateAverageWeather(
  items: (ClothingItem | undefined)[]
): number {
  const validItems = items.filter(
    (item): item is ClothingItem => item !== undefined
  );

  if (validItems.length === 0) {
    return 0;
  }

  const sum = validItems.reduce(
    (acc, item) => acc + item.weatherSuitability,
    0
  );

  return Math.round(sum / validItems.length);
}

/**
 * Generate outfits with more relaxed matching
 * Falls back to any available items if color matching is too strict
 */
export function generateOutfitsRelaxed(
  items: ClothingItem[],
  preferences: OutfitPreferences
): Outfit[] {
  // Try strict matching first
  const strictOutfits = generateOutfits(items, preferences);

  // If we got enough outfits, return them
  if (strictOutfits.length >= (preferences.maxOutfits || 10)) {
    return strictOutfits;
  }

  // Otherwise, try with relaxed style matching
  const relaxedPreferences = {
    ...preferences,
    maxOutfits: (preferences.maxOutfits || 10) - strictOutfits.length,
  };

  const usedItemIds = new Set(
    strictOutfits.flatMap((outfit) =>
      [outfit.bottom, outfit.base, outfit.mid, outfit.outer, outfit.coat]
        .filter((item): item is ClothingItem => item !== undefined)
        .map((item) => item.id)
    )
  );

  // Filter out already used items
  const remainingItems = items.filter((item) => !usedItemIds.has(item.id));

  // Try generating with any style (not just the preferred one)
  const anyStyleOutfits = generateOutfitsAnyStyle(
    remainingItems,
    relaxedPreferences
  );

  return [...strictOutfits, ...anyStyleOutfits];
}

/**
 * Generate outfits ignoring style preference
 */
function generateOutfitsAnyStyle(
  items: ClothingItem[],
  preferences: OutfitPreferences
): Outfit[] {
  const {
    weatherSuitability,
    weatherTolerance = 2,
    maxOutfits = 10,
  } = preferences;

  const outfits: Outfit[] = [];
  const usedItems = new Set<number>();

  // Filter only by weather and availability
  const minWeather = weatherSuitability - weatherTolerance;
  const maxWeather = weatherSuitability + weatherTolerance;

  const filteredItems = items.filter((item) => {
    return (
      item.isAvailable !== false && // Only include available items (handles both false and 0)
      item.weatherSuitability >= minWeather &&
      item.weatherSuitability <= maxWeather
    );
  });

  // Organize by layer
  const itemsByLayer: Record<number, ClothingItem[]> = {
    0: [],
    1: [],
    2: [],
    3: [],
    4: [],
  };

  filteredItems.forEach((item) => {
    if (item.layerLevel >= 0 && item.layerLevel <= 4) {
      itemsByLayer[item.layerLevel].push(item);
    }
  });

  const bottoms = itemsByLayer[3];

  for (const bottom of bottoms) {
    if (outfits.length >= maxOutfits) {
      break;
    }

    if (usedItems.has(bottom.id)) {
      continue;
    }

    const matchingBase = findMatchingItem(itemsByLayer[0], bottom, usedItems);
    const matchingMid = findMatchingItem(itemsByLayer[1], bottom, usedItems);
    const matchingOuter = findMatchingItem(itemsByLayer[2], bottom, usedItems);
    const matchingCoat = findMatchingItem(itemsByLayer[4], bottom, usedItems);

    if (matchingBase || matchingMid || matchingOuter) {
      const outfit: Outfit = {
        id: `outfit-${Date.now()}-${bottom.id}`,
        bottom,
        base: matchingBase,
        mid: matchingMid,
        outer: matchingOuter,
        coat: matchingCoat,
        averageWeather: calculateAverageWeather([
          bottom,
          matchingBase,
          matchingMid,
          matchingOuter,
          matchingCoat,
        ]),
        style: bottom.style,
      };

      usedItems.add(bottom.id);
      if (matchingBase) usedItems.add(matchingBase.id);
      if (matchingMid) usedItems.add(matchingMid.id);
      if (matchingOuter) usedItems.add(matchingOuter.id);
      if (matchingCoat) usedItems.add(matchingCoat.id);

      outfits.push(outfit);
    }
  }

  return outfits;
}
