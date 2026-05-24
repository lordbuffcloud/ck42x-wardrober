"use server";

import { db } from "@/db";
import { clothingItems } from "@/db/schema";
import {
  generateOutfitsRelaxed,
  OutfitPreferences,
  Outfit,
} from "@/lib/generate-outfits-improved";

export async function generateOutfitsAction(
  preferences: OutfitPreferences
): Promise<Outfit[]> {
  try {
    // Fetch all clothing items from database
    const items = await db.select().from(clothingItems);

    // Generate outfits using the improved algorithm
    const outfits = generateOutfitsRelaxed(items, preferences);

    return outfits;
  } catch (error) {
    console.error("Error generating outfits:", error);
    return [];
  }
}
