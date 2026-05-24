import { ClothingItem } from "@/db/schema";
import { colorsMatchEnhanced, isNeutralColor } from "./color-theory";

/**
 * Style compatibility matrix
 * Defines which styles work well together
 */
const STYLE_COMPATIBILITY: Record<string, string[]> = {
  formal: ["formal", "business casual"],
  "business casual": ["business casual", "formal", "casual"],
  casual: ["casual", "business casual", "sporty"],
  sporty: ["sporty", "casual"],
  vintage: ["vintage", "casual"],
  streetwear: ["streetwear", "casual", "sporty"],
  preppy: ["preppy", "casual", "business casual"],
};

/**
 * Formality level for each style
 * Higher number = more formal
 */
const FORMALITY_LEVELS: Record<string, number> = {
  formal: 5,
  "business casual": 4,
  preppy: 3,
  casual: 2,
  vintage: 2,
  streetwear: 1,
  sporty: 1,
};

/**
 * Check if two styles are compatible
 */
export function areStylesCompatible(style1: string, style2: string): boolean {
  const s1 = style1.toLowerCase();
  const s2 = style2.toLowerCase();

  // Same style is always compatible
  if (s1 === s2) return true;

  // Check compatibility matrix
  const compatible = STYLE_COMPATIBILITY[s1];
  if (compatible && compatible.includes(s2)) {
    return true;
  }

  return false;
}

/**
 * Get formality level for a style
 * Returns 1-5, where 5 is most formal
 */
export function getFormalityLevel(style: string): number {
  return FORMALITY_LEVELS[style.toLowerCase()] || 2; // Default to casual (2)
}

/**
 * Check if a pattern is busy/loud
 */
function isBusyPattern(pattern: string): boolean {
  const busy = ["floral", "graphic", "paisley", "abstract", "polka dot"];
  return busy.includes(pattern.toLowerCase());
}

/**
 * Count how many patterned items are in the outfit
 */
function countPatterns(items: ClothingItem[]): {
  total: number;
  busy: number;
  subtle: number;
} {
  let total = 0;
  let busy = 0;
  let subtle = 0;

  items.forEach((item) => {
    if (item.pattern && item.pattern !== "solid") {
      total++;
      if (isBusyPattern(item.pattern)) {
        busy++;
      } else {
        subtle++;
      }
    }
  });

  return { total, busy, subtle };
}

/**
 * Score an outfit based on multiple quality factors
 * Returns a score from 0-100
 */
export interface OutfitScore {
  total: number;
  breakdown: {
    colorHarmony: number;
    weatherCoherence: number;
    styleCompatibility: number;
    formalityConsistency: number;
    patternBalance: number;
    completeness: number;
  };
}

export function scoreOutfit(
  bottom: ClothingItem,
  base?: ClothingItem,
  mid?: ClothingItem,
  outer?: ClothingItem,
  coat?: ClothingItem
): OutfitScore {
  const items = [bottom, base, mid, outer, coat].filter(
    (item): item is ClothingItem => item !== undefined
  );

  let colorHarmony = 0;
  let weatherCoherence = 0;
  let styleCompatibility = 0;
  let formalityConsistency = 0;
  let patternBalance = 0;
  let completeness = 0;

  // 1. Color Harmony (0-20 points)
  // Check if all items have good color matches
  let colorMatches = 0;
  let colorComparisons = 0;

  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      colorComparisons++;
      if (colorsMatchEnhanced(items[i].colorHex, items[j].colorHex)) {
        colorMatches++;
      }
    }
  }

  if (colorComparisons > 0) {
    colorHarmony = (colorMatches / colorComparisons) * 20;
  } else {
    colorHarmony = 20; // Single item, perfect harmony
  }

  // 2. Weather Coherence (0-20 points)
  // All items should be within 3 points of each other
  const weatherRatings = items.map((item) => item.weatherSuitability);
  const minWeather = Math.min(...weatherRatings);
  const maxWeather = Math.max(...weatherRatings);
  const weatherSpread = maxWeather - minWeather;

  if (weatherSpread === 0) {
    weatherCoherence = 20; // Perfect match
  } else if (weatherSpread <= 2) {
    weatherCoherence = 17; // Excellent
  } else if (weatherSpread <= 3) {
    weatherCoherence = 14; // Good
  } else if (weatherSpread <= 4) {
    weatherCoherence = 10; // Acceptable
  } else if (weatherSpread <= 5) {
    weatherCoherence = 5; // Poor
  } else {
    weatherCoherence = 0; // Very poor (e.g., winter coat with shorts)
  }

  // 3. Style Compatibility (0-20 points)
  // Check if all styles work together
  let styleMatches = 0;
  let styleComparisons = 0;

  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      styleComparisons++;
      if (areStylesCompatible(items[i].style, items[j].style)) {
        styleMatches++;
      }
    }
  }

  if (styleComparisons > 0) {
    styleCompatibility = (styleMatches / styleComparisons) * 20;
  } else {
    styleCompatibility = 20;
  }

  // 4. Formality Consistency (0-15 points)
  // All items should be within 2 formality levels of each other
  const formalityLevels = items.map((item) => getFormalityLevel(item.style));
  const minFormality = Math.min(...formalityLevels);
  const maxFormality = Math.max(...formalityLevels);
  const formalitySpread = maxFormality - minFormality;

  if (formalitySpread === 0) {
    formalityConsistency = 15; // Perfect
  } else if (formalitySpread === 1) {
    formalityConsistency = 12; // Great
  } else if (formalitySpread === 2) {
    formalityConsistency = 8; // Acceptable
  } else {
    formalityConsistency = 0; // Too much variation (e.g., tuxedo with gym shorts)
  }

  // 5. Pattern Balance (0-15 points)
  const patterns = countPatterns(items);

  if (patterns.total === 0) {
    patternBalance = 15; // All solid - classic
  } else if (patterns.busy === 0 && patterns.subtle <= 2) {
    patternBalance = 15; // Good - subtle patterns only
  } else if (patterns.busy === 1 && patterns.subtle <= 1) {
    patternBalance = 12; // Good - one busy pattern with at most one subtle
  } else if (patterns.busy === 0 && patterns.subtle <= 3) {
    patternBalance = 10; // Acceptable - multiple subtle patterns
  } else if (patterns.busy === 1 && patterns.subtle === 2) {
    patternBalance = 7; // Getting busy
  } else if (patterns.busy <= 1 && patterns.total <= 3) {
    patternBalance = 5; // Too many patterns but not terrible
  } else {
    patternBalance = 0; // Pattern overload
  }

  // 6. Completeness (0-10 points)
  // Outfit should have essential layers
  const hasBottom = !!bottom;
  const hasTop = !!(mid || outer); // At least one top layer
  const appropriateForWeather = coat
    ? bottom.weatherSuitability >= 7
    : true; // If there's a coat, weather should be cold

  if (hasBottom && hasTop) {
    completeness = 10; // Complete outfit
  } else if (hasBottom || hasTop) {
    completeness = 5; // Incomplete
  } else {
    completeness = 0; // Missing essentials
  }

  // Apply weather appropriateness penalty
  if (!appropriateForWeather) {
    completeness = Math.max(0, completeness - 3);
  }

  const total =
    colorHarmony +
    weatherCoherence +
    styleCompatibility +
    formalityConsistency +
    patternBalance +
    completeness;

  return {
    total: Math.round(total),
    breakdown: {
      colorHarmony: Math.round(colorHarmony),
      weatherCoherence: Math.round(weatherCoherence),
      styleCompatibility: Math.round(styleCompatibility),
      formalityConsistency: Math.round(formalityConsistency),
      patternBalance: Math.round(patternBalance),
      completeness: Math.round(completeness),
    },
  };
}

/**
 * Check if an outfit meets minimum quality standards
 */
export function isOutfitAcceptable(
  bottom: ClothingItem,
  base?: ClothingItem,
  mid?: ClothingItem,
  outer?: ClothingItem,
  coat?: ClothingItem
): boolean {
  const score = scoreOutfit(bottom, base, mid, outer, coat);

  // Minimum total score of 60/100
  // Must have at least acceptable scores in key areas
  return (
    score.total >= 60 &&
    score.breakdown.weatherCoherence >= 10 &&
    score.breakdown.styleCompatibility >= 10 &&
    score.breakdown.completeness >= 5
  );
}
