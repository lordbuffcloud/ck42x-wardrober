import { ClothingItem } from "@/db/schema";
import { colorsMatchEnhanced } from "./color-theory";
import { scoreOutfit, isOutfitAcceptable, OutfitScore } from "./outfit-quality";

/**
 * Filter preferences for outfit generation
 */
export interface OutfitPreferences {
  weatherSuitability: number; // Target weather rating (1-10)
  weatherTolerance?: number; // How much variance allowed (default: 2)
  style: string; // Preferred style (e.g., "casual", "formal")
  maxOutfits?: number; // Maximum number of outfits to generate (default: 10)
  minQualityScore?: number; // Minimum quality score (0-100, default: 60)
}

/**
 * An outfit consists of multiple layers with quality score
 */
export interface Outfit {
  id: string; // Unique identifier for the outfit
  bottom: ClothingItem; // Layer 3 - bottoms
  base?: ClothingItem; // Layer 0 - base layer
  mid?: ClothingItem; // Layer 1 - mid layer
  outer?: ClothingItem; // Layer 2 - outer layer
  coat?: ClothingItem; // Layer 4 - outerwear/coat
  averageWeather: number; // Average weather suitability
  style: string; // Overall style
  qualityScore: OutfitScore; // Quality score breakdown
}

/**
 * Generate high-quality outfits from clothing items
 *
 * Improvements:
 * - Uses multiple seeding strategies (bottoms, tops)
 * - Validates weather coherence (all items within 3 points)
 * - Checks pattern balance (max 1-2 patterns)
 * - Ensures style compatibility
 * - Scores and ranks outfits by quality
 * - Validates outfit completeness
 */
export function generateOutfitsImproved(
  items: ClothingItem[],
  preferences: OutfitPreferences
): Outfit[] {
  const {
    weatherSuitability,
    weatherTolerance = 2,
    style,
    maxOutfits = 10,
    minQualityScore = 60,
  } = preferences;

  const allOutfits: Outfit[] = [];
  const usedItems = new Set<number>();

  // Step 1: Filter items by weather and availability
  const minWeather = weatherSuitability - weatherTolerance;
  const maxWeather = weatherSuitability + weatherTolerance;

  const availableItems = items.filter((item) => {
    return (
      item.isAvailable !== false &&
      item.weatherSuitability >= minWeather &&
      item.weatherSuitability <= maxWeather
    );
  });

  // Step 2: Organize items by layer
  const itemsByLayer: Record<number, ClothingItem[]> = {
    0: [], // base
    1: [], // mid
    2: [], // outer
    3: [], // bottom
    4: [], // coat
  };

  availableItems.forEach((item) => {
    if (item.layerLevel >= 0 && item.layerLevel <= 4) {
      itemsByLayer[item.layerLevel].push(item);
    }
  });

  // Step 3: Generate outfits using multiple seeding strategies

  // Strategy 1: Seed from bottoms (traditional approach)
  const bottomSeededOutfits = generateFromBottoms(
    itemsByLayer,
    style,
    weatherSuitability,
    usedItems
  );
  allOutfits.push(...bottomSeededOutfits);

  // Strategy 2: Seed from statement pieces (outer layers, unique items)
  const statementSeededOutfits = generateFromStatementPieces(
    itemsByLayer,
    style,
    weatherSuitability,
    usedItems
  );
  allOutfits.push(...statementSeededOutfits);

  // Step 4: Score all outfits
  const scoredOutfits = allOutfits.map((outfit) => ({
    ...outfit,
    qualityScore: scoreOutfit(
      outfit.bottom,
      outfit.base,
      outfit.mid,
      outfit.outer,
      outfit.coat
    ),
  }));

  // Step 5: Filter by minimum quality and sort by score
  const qualityOutfits = scoredOutfits
    .filter((outfit) => outfit.qualityScore.total >= minQualityScore)
    .sort((a, b) => b.qualityScore.total - a.qualityScore.total);

  // Step 6: Return top N outfits
  return qualityOutfits.slice(0, maxOutfits);
}

/**
 * Strategy 1: Generate outfits seeded from bottoms
 */
function generateFromBottoms(
  itemsByLayer: Record<number, ClothingItem[]>,
  preferredStyle: string,
  targetWeather: number,
  usedItems: Set<number>
): Outfit[] {
  const outfits: Outfit[] = [];
  const bottoms = itemsByLayer[3];

  // Prefer items matching the style, but include all
  const sortedBottoms = bottoms.sort((a, b) => {
    const aMatches = a.style.toLowerCase() === preferredStyle.toLowerCase() ? 1 : 0;
    const bMatches = b.style.toLowerCase() === preferredStyle.toLowerCase() ? 1 : 0;
    return bMatches - aMatches;
  });

  for (const bottom of sortedBottoms) {
    if (usedItems.has(bottom.id)) continue;

    // Find matching pieces
    const matchingBase = findBestMatch(
      itemsByLayer[0],
      bottom,
      targetWeather,
      usedItems
    );
    const matchingMid = findBestMatch(
      itemsByLayer[1],
      bottom,
      targetWeather,
      usedItems
    );
    const matchingOuter = findBestMatch(
      itemsByLayer[2],
      bottom,
      targetWeather,
      usedItems
    );
    const matchingCoat = findBestMatch(
      itemsByLayer[4],
      bottom,
      targetWeather,
      usedItems
    );

    // Validate completeness: must have at least one top
    if (matchingMid || matchingOuter) {
      // Check if outfit is acceptable quality
      if (
        isOutfitAcceptable(
          bottom,
          matchingBase,
          matchingMid,
          matchingOuter,
          matchingCoat
        )
      ) {
        const outfit: Outfit = {
          id: `outfit-${Date.now()}-${Math.random()}`,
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
          qualityScore: scoreOutfit(
            bottom,
            matchingBase,
            matchingMid,
            matchingOuter,
            matchingCoat
          ),
        };

        // Mark items as used
        usedItems.add(bottom.id);
        if (matchingBase) usedItems.add(matchingBase.id);
        if (matchingMid) usedItems.add(matchingMid.id);
        if (matchingOuter) usedItems.add(matchingOuter.id);
        if (matchingCoat) usedItems.add(matchingCoat.id);

        outfits.push(outfit);
      }
    }
  }

  return outfits;
}

/**
 * Strategy 2: Generate outfits seeded from statement pieces
 * Focus on outer layers and unique items
 */
function generateFromStatementPieces(
  itemsByLayer: Record<number, ClothingItem[]>,
  preferredStyle: string,
  targetWeather: number,
  usedItems: Set<number>
): Outfit[] {
  const outfits: Outfit[] = [];

  // Statement pieces are typically: coats, outer layers, or patterned items
  const statementPieces = [
    ...itemsByLayer[4], // coats
    ...itemsByLayer[2], // outer layers
  ].filter((item) => !usedItems.has(item.id));

  // Prioritize patterned or unique items
  const sortedStatements = statementPieces.sort((a, b) => {
    const aPatterned = a.pattern && a.pattern !== "solid" ? 1 : 0;
    const bPatterned = b.pattern && b.pattern !== "solid" ? 1 : 0;
    return bPatterned - aPatterned;
  });

  for (const statement of sortedStatements) {
    if (usedItems.has(statement.id)) continue;

    const isCoat = statement.layerLevel === 4;
    const isOuter = statement.layerLevel === 2;

    // Find complementary pieces
    const bottom = findBestMatch(
      itemsByLayer[3],
      statement,
      targetWeather,
      usedItems
    );

    if (!bottom) continue;

    const base = findBestMatch(
      itemsByLayer[0],
      statement,
      targetWeather,
      usedItems
    );
    const mid = findBestMatch(
      itemsByLayer[1],
      statement,
      targetWeather,
      usedItems
    );

    // Build outfit based on statement piece type
    let outer: ClothingItem | undefined;
    let coat: ClothingItem | undefined;

    if (isCoat) {
      coat = statement;
      outer = findBestMatch(itemsByLayer[2], statement, targetWeather, usedItems);
    } else if (isOuter) {
      outer = statement;
      coat = findBestMatch(itemsByLayer[4], statement, targetWeather, usedItems);
    }

    // Must have at least one top
    if (mid || outer) {
      if (isOutfitAcceptable(bottom, base, mid, outer, coat)) {
        const outfit: Outfit = {
          id: `outfit-${Date.now()}-${Math.random()}`,
          bottom,
          base,
          mid,
          outer,
          coat,
          averageWeather: calculateAverageWeather([bottom, base, mid, outer, coat]),
          style: statement.style,
          qualityScore: scoreOutfit(bottom, base, mid, outer, coat),
        };

        // Mark as used
        usedItems.add(bottom.id);
        if (base) usedItems.add(base.id);
        if (mid) usedItems.add(mid.id);
        if (outer) usedItems.add(outer.id);
        if (coat) usedItems.add(coat.id);

        outfits.push(outfit);
      }
    }
  }

  return outfits;
}

/**
 * Find the best matching item from a layer
 * Considers color, weather, and pattern balance
 */
function findBestMatch(
  layerItems: ClothingItem[],
  seedItem: ClothingItem,
  targetWeather: number,
  usedItems: Set<number>
): ClothingItem | undefined {
  const candidates = layerItems.filter((item) => !usedItems.has(item.id));

  if (candidates.length === 0) return undefined;

  // Score each candidate
  const scored = candidates.map((item) => {
    let score = 0;

    // Color match (most important)
    if (colorsMatchEnhanced(item.colorHex, seedItem.colorHex)) {
      score += 10;
    }

    // Weather proximity (within 3 points ideal)
    const weatherDiff = Math.abs(item.weatherSuitability - targetWeather);
    if (weatherDiff <= 1) score += 8;
    else if (weatherDiff <= 2) score += 5;
    else if (weatherDiff <= 3) score += 2;

    // Weather coherence with seed item
    const seedWeatherDiff = Math.abs(
      item.weatherSuitability - seedItem.weatherSuitability
    );
    if (seedWeatherDiff <= 2) score += 5;
    else if (seedWeatherDiff <= 3) score += 2;

    // Pattern considerations: avoid too many patterns
    // If seed is patterned, prefer solid
    if (seedItem.pattern && seedItem.pattern !== "solid") {
      if (item.pattern === "solid") score += 5;
    }

    // Style match bonus
    if (item.style.toLowerCase() === seedItem.style.toLowerCase()) {
      score += 3;
    }

    return { item, score };
  });

  // Sort by score and return best
  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.item;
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

  if (validItems.length === 0) return 0;

  const sum = validItems.reduce((acc, item) => acc + item.weatherSuitability, 0);
  return Math.round(sum / validItems.length);
}

/**
 * Relaxed generation that falls back if strict matching produces too few outfits
 */
export function generateOutfitsRelaxed(
  items: ClothingItem[],
  preferences: OutfitPreferences
): Outfit[] {
  // Try with strict quality standards
  const strictOutfits = generateOutfitsImproved(items, {
    ...preferences,
    minQualityScore: preferences.minQualityScore || 60,
  });

  // If we have enough, return them
  if (strictOutfits.length >= (preferences.maxOutfits || 10)) {
    return strictOutfits;
  }

  // Otherwise, relax quality standards and try again with unused items
  const usedItemIds = new Set(
    strictOutfits.flatMap((outfit) =>
      [outfit.bottom, outfit.base, outfit.mid, outfit.outer, outfit.coat]
        .filter((item): item is ClothingItem => item !== undefined)
        .map((item) => item.id)
    )
  );

  const remainingItems = items.filter((item) => !usedItemIds.has(item.id));

  const relaxedOutfits = generateOutfitsImproved(remainingItems, {
    ...preferences,
    minQualityScore: 50, // Lower threshold
    maxOutfits: (preferences.maxOutfits || 10) - strictOutfits.length,
  });

  return [...strictOutfits, ...relaxedOutfits];
}
