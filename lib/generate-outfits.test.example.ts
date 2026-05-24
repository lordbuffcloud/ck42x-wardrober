/**
 * Example usage and test cases for the outfit generation utility
 *
 * This file demonstrates how to use the generateOutfits function
 * and shows example test cases for color theory matching.
 */

import { ClothingItem } from "@/db/schema";
import { generateOutfits, OutfitPreferences } from "./generate-outfits";
import {
  colorsMatch,
  isComplementary,
  isAnalogous,
  isNeutralColor,
} from "./color-theory";

// ===================================
// Color Theory Examples
// ===================================

console.log("=== Color Theory Tests ===\n");

// Test complementary colors (opposite on color wheel, ~180 degrees)
console.log("Complementary Colors:");
console.log("Red (#FF0000) & Cyan (#00FFFF):", isComplementary("#FF0000", "#00FFFF")); // true
console.log("Blue (#0000FF) & Orange (#FFA500):", isComplementary("#0000FF", "#FFA500")); // true
console.log("Green (#00FF00) & Magenta (#FF00FF):", isComplementary("#00FF00", "#FF00FF")); // true

console.log("\nAnalogous Colors (adjacent, ~30 degrees):");
console.log("Red (#FF0000) & Orange (#FF8800):", isAnalogous("#FF0000", "#FF8800")); // true
console.log("Blue (#0000FF) & Purple (#8800FF):", isAnalogous("#0000FF", "#8800FF")); // true
console.log("Green (#00FF00) & Yellow-Green (#88FF00):", isAnalogous("#00FF00", "#88FF00")); // true

console.log("\nNeutral Colors:");
console.log("White (#FFFFFF):", isNeutralColor("#FFFFFF")); // true
console.log("Black (#000000):", isNeutralColor("#000000")); // true
console.log("Gray (#808080):", isNeutralColor("#808080")); // true
console.log("Beige (#F5F5DC):", isNeutralColor("#F5F5DC")); // true
console.log("Red (#FF0000):", isNeutralColor("#FF0000")); // false

// ===================================
// Outfit Generation Examples
// ===================================

console.log("\n=== Outfit Generation Examples ===\n");

// Example clothing items
const exampleItems: ClothingItem[] = [
  // Bottoms (Layer 3)
  {
    id: 1,
    imagePath: "/uploads/jeans.jpg",
    category: "jeans",
    layerLevel: 3,
    colorHex: "#1E3A8A", // Dark blue
    style: "casual",
    weatherSuitability: 5,
    locationName: "Main Closet",
  },
  {
    id: 2,
    imagePath: "/uploads/khakis.jpg",
    category: "khakis",
    layerLevel: 3,
    colorHex: "#D2B48C", // Tan/beige
    style: "business casual",
    weatherSuitability: 6,
    locationName: "Main Closet",
  },

  // Base layers (Layer 0)
  {
    id: 3,
    imagePath: "/uploads/white-tee.jpg",
    category: "t-shirt",
    layerLevel: 0,
    colorHex: "#FFFFFF", // White (neutral)
    style: "casual",
    weatherSuitability: 3,
    locationName: "Drawer A",
  },
  {
    id: 4,
    imagePath: "/uploads/orange-tee.jpg",
    category: "t-shirt",
    layerLevel: 0,
    colorHex: "#FF8800", // Orange (complementary to blue)
    style: "casual",
    weatherSuitability: 3,
    locationName: "Drawer A",
  },

  // Mid layers (Layer 1)
  {
    id: 5,
    imagePath: "/uploads/cardigan.jpg",
    category: "cardigan",
    layerLevel: 1,
    colorHex: "#808080", // Gray (neutral)
    style: "casual",
    weatherSuitability: 6,
    locationName: "Hanging Rod",
  },
  {
    id: 6,
    imagePath: "/uploads/blue-sweater.jpg",
    category: "sweater",
    layerLevel: 1,
    colorHex: "#4169E1", // Royal blue (analogous to dark blue)
    style: "casual",
    weatherSuitability: 7,
    locationName: "Drawer B",
  },

  // Outer layers (Layer 2)
  {
    id: 7,
    imagePath: "/uploads/denim-jacket.jpg",
    category: "denim jacket",
    layerLevel: 2,
    colorHex: "#5B7C99", // Light blue
    style: "casual",
    weatherSuitability: 5,
    locationName: "Coat Rack",
  },
];

// Example 1: Generate casual outfits for mild weather
const casualPreferences: OutfitPreferences = {
  weatherSuitability: 5,
  weatherTolerance: 2,
  style: "casual",
  maxOutfits: 3,
};

console.log("Example 1: Casual outfits for mild weather (rating 5)");
const casualOutfits = generateOutfits(exampleItems, casualPreferences);
console.log(`Generated ${casualOutfits.length} outfits`);
casualOutfits.forEach((outfit, index) => {
  console.log(`\nOutfit ${index + 1}:`);
  console.log(`  Bottom: ${outfit.bottom.category} (${outfit.bottom.colorHex})`);
  if (outfit.base) console.log(`  Base: ${outfit.base.category} (${outfit.base.colorHex})`);
  if (outfit.mid) console.log(`  Mid: ${outfit.mid.category} (${outfit.mid.colorHex})`);
  if (outfit.outer) console.log(`  Outer: ${outfit.outer.category} (${outfit.outer.colorHex})`);
  console.log(`  Average Weather: ${outfit.averageWeather}/10`);
});

// Example 2: Generate business casual outfits
const businessPreferences: OutfitPreferences = {
  weatherSuitability: 6,
  weatherTolerance: 2,
  style: "business casual",
  maxOutfits: 2,
};

console.log("\n\nExample 2: Business casual outfits for cooler weather (rating 6)");
const businessOutfits = generateOutfits(exampleItems, businessPreferences);
console.log(`Generated ${businessOutfits.length} outfits`);

// ===================================
// Used Items Blacklist Example
// ===================================

console.log("\n\n=== Used Items Blacklist Demo ===\n");
console.log("The generateOutfits function ensures each item is used only once:");
console.log("- Item IDs are tracked in a Set<number>");
console.log("- Once an item is used in an outfit, it's added to the blacklist");
console.log("- Subsequent outfit generation skips blacklisted items");
console.log("- This prevents duplicate usage in the same batch");

// ===================================
// Algorithm Summary
// ===================================

console.log("\n\n=== Algorithm Summary ===\n");
console.log("1. FILTER: Items by weather suitability (±tolerance) and style");
console.log("2. ORGANIZE: Group items by layer level (0-4)");
console.log("3. SEED: Use Layer 3 (bottoms) as starting point");
console.log("4. MATCH: For each bottom, find matching items:");
console.log("   - Base (Layer 0)");
console.log("   - Mid (Layer 1)");
console.log("   - Outer (Layer 2)");
console.log("   - Coat (Layer 4) - optional");
console.log("5. COLOR THEORY: Match using complementary or analogous colors");
console.log("   - Complementary: ~180° apart on color wheel");
console.log("   - Analogous: ~30° apart on color wheel");
console.log("   - Neutrals: Match with everything (low saturation)");
console.log("6. BLACKLIST: Track used items to prevent reuse");
console.log("7. RETURN: Array of complete outfit objects");

// ===================================
// Layer Level Reference
// ===================================

console.log("\n\n=== Layer Level Reference ===\n");
console.log("Layer 0: Base - underwear, base layers, thin t-shirts");
console.log("Layer 1: Mid - shirts, blouses, light sweaters");
console.log("Layer 2: Outer - jackets, cardigans, blazers");
console.log("Layer 3: Bottom - pants, jeans, skirts, shorts (SEED)");
console.log("Layer 4: Coat - heavy outerwear, winter coats");

export {};
