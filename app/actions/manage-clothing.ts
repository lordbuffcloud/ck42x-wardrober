"use server";

import { db } from "@/db";
import { clothingItems } from "@/db/schema";
import { eq } from "drizzle-orm";
import { unlink } from "fs/promises";
import { join } from "path";

export async function deleteClothingItem(id: number) {
  try {
    // Get the item to find the image path
    const [item] = await db
      .select()
      .from(clothingItems)
      .where(eq(clothingItems.id, id))
      .limit(1);

    if (!item) {
      return { success: false, error: "Item not found" };
    }

    // Delete the image file
    try {
      const imagePath = join(process.cwd(), "public", item.imagePath);
      await unlink(imagePath);
    } catch (fileError) {
      console.error("Error deleting image file:", fileError);
      // Continue with DB deletion even if file deletion fails
    }

    // Delete from database
    await db.delete(clothingItems).where(eq(clothingItems.id, id));

    return { success: true };
  } catch (error) {
    console.error("Delete error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
}

export async function updateClothingItem(
  id: number,
  data: {
    category: string;
    layerLevel: number;
    colorHex: string;
    style: string;
    weatherSuitability: number;
    locationName: string;
    pattern: string;
  }
) {
  try {
    // Validate the data
    if (
      !data.category ||
      typeof data.layerLevel !== "number" ||
      data.layerLevel < 0 ||
      data.layerLevel > 4 ||
      !data.colorHex ||
      !data.style ||
      typeof data.weatherSuitability !== "number" ||
      data.weatherSuitability < 1 ||
      data.weatherSuitability > 10 ||
      !data.locationName ||
      !data.pattern
    ) {
      return {
        success: false,
        error: "Invalid data provided",
      };
    }

    // Update the item
    const [updatedItem] = await db
      .update(clothingItems)
      .set({
        category: data.category,
        layerLevel: data.layerLevel,
        colorHex: data.colorHex,
        style: data.style,
        weatherSuitability: data.weatherSuitability,
        locationName: data.locationName,
        pattern: data.pattern,
      })
      .where(eq(clothingItems.id, id))
      .returning();

    if (!updatedItem) {
      return { success: false, error: "Item not found" };
    }

    return { success: true, item: updatedItem };
  } catch (error) {
    console.error("Update error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
}
