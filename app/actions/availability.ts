"use server";

import { db } from "@/db";
import { clothingItems } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";

/**
 * Mark an outfit as worn - sets all items in the outfit as unavailable
 * Automatically skips shoes and accessories (Layer 0) since they don't go in laundry
 */
export async function markOutfitAsWorn(itemIds: number[]) {
  try {
    console.log("markOutfitAsWorn called with itemIds:", itemIds);

    if (itemIds.length === 0) {
      console.error("No items provided");
      return { success: false, error: "No items provided" };
    }

    // Get the items to check which ones are shoes/accessories
    const itemsToCheck = await db
      .select()
      .from(clothingItems)
      .where(inArray(clothingItems.id, itemIds));

    // Filter out shoes and Layer 0 items (accessories that don't go in laundry)
    const itemsToMarkUnavailable = itemsToCheck.filter((item) => {
      const isShoe = item.category.toLowerCase().includes("shoe");
      const isAccessory = item.layerLevel === 0; // Layer 0 is for items that don't go in laundry
      return !isShoe && !isAccessory;
    });

    if (itemsToMarkUnavailable.length === 0) {
      console.log("No items to mark as unavailable (all were shoes/accessories)");
      return { success: true, message: "No items sent to laundry (shoes/accessories skipped)" };
    }

    const idsToMark = itemsToMarkUnavailable.map((item) => item.id);

    // Mark filtered items as unavailable (in laundry)
    // Use 0 for false since SQLite stores booleans as integers
    const result = await db
      .update(clothingItems)
      .set({ isAvailable: 0 as any })
      .where(inArray(clothingItems.id, idsToMark));

    console.log("Update result:", result);
    console.log("Marked items as unavailable:", idsToMark);
    console.log("Skipped shoes/accessories:", itemIds.filter(id => !idsToMark.includes(id)));

    revalidatePath("/wardrobe");
    revalidatePath("/outfits");

    return { success: true };
  } catch (error) {
    console.error("Error marking outfit as worn:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
}

/**
 * Mark a single item as available (after washing)
 */
export async function markItemAvailable(itemId: number) {
  try {
    console.log("markItemAvailable called with itemId:", itemId);

    // Use 1 for true since SQLite stores booleans as integers
    await db
      .update(clothingItems)
      .set({ isAvailable: 1 as any })
      .where(eq(clothingItems.id, itemId));

    console.log("Marked item as available:", itemId);

    revalidatePath("/wardrobe");
    revalidatePath("/outfits");

    return { success: true };
  } catch (error) {
    console.error("Error marking item as available:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
}

/**
 * Mark a single item as unavailable (send to laundry)
 */
export async function markItemUnavailable(itemId: number) {
  try {
    console.log("markItemUnavailable called with itemId:", itemId);

    // Use 0 for false since SQLite stores booleans as integers
    await db
      .update(clothingItems)
      .set({ isAvailable: 0 as any })
      .where(eq(clothingItems.id, itemId));

    console.log("Marked item as unavailable:", itemId);

    revalidatePath("/wardrobe");
    revalidatePath("/outfits");

    return { success: true };
  } catch (error) {
    console.error("Error marking item as unavailable:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
}

/**
 * Mark multiple items as available
 */
export async function markItemsAvailable(itemIds: number[]) {
  try {
    if (itemIds.length === 0) {
      return { success: false, error: "No items provided" };
    }

    await db
      .update(clothingItems)
      .set({ isAvailable: true })
      .where(inArray(clothingItems.id, itemIds));

    revalidatePath("/wardrobe");
    revalidatePath("/outfits");

    return { success: true };
  } catch (error) {
    console.error("Error marking items as available:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
}
