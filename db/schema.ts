import { sqliteTable, integer, text } from "drizzle-orm/sqlite-core";

export const clothingItems = sqliteTable("clothing_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  imagePath: text("image_path").notNull(),
  category: text("category").notNull(),
  layerLevel: integer("layer_level").notNull(), // 0-4
  colorHex: text("color_hex").notNull(),
  style: text("style").notNull(),
  weatherSuitability: integer("weather_suitability").notNull(), // 1-10
  locationName: text("location_name").notNull(),
  isAvailable: integer("is_available", { mode: "boolean" }).notNull().default(true), // true = available, false = in laundry
  pattern: text("pattern").notNull().default("solid"), // solid, striped, plaid, floral, graphic, etc.
});

export type ClothingItem = typeof clothingItems.$inferSelect;
export type NewClothingItem = typeof clothingItems.$inferInsert;
