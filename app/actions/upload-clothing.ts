"use server";

import { db } from "@/db";
import { clothingItems } from "@/db/schema";
import { writeFile } from "fs/promises";
import { join } from "path";
import { randomUUID } from "crypto";
import OpenAI from "openai";

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const ANALYSIS_PROMPT = `Analyze the CLOTHING ITEM in this image and return ONLY valid JSON with no additional text, markdown formatting, or code blocks.

IMPORTANT: Focus ONLY on the clothing item itself, ignore any background, floor, walls, or other objects.

CATEGORY GUIDELINES:
- "dress shirt" = button-up collared shirt, typically worn with dress pants (formal/business)
- "button-up shirt" = casual button-up shirt
- "t-shirt" = short sleeve casual shirt, no buttons, no collar
- "polo shirt" = short sleeve shirt with collar and buttons at neck
- "jacket" = heavy outer layer worn OVER shirts (blazer, sport coat, suit jacket)
- "sweater" = knitted pullover or cardigan
- "hoodie" = sweatshirt with hood
- "jeans" = denim pants
- "dress pants" = formal trousers (slacks, suit pants)
- "shorts" = short pants
- "shoes" = footwear (sneakers, dress shoes, boots, sandals)

LAYER LEVEL GUIDE (CRITICAL - Follow exactly):
- 0 = underwear, undershirt, base layer, SHOES (footwear/accessories that don't go in laundry)
- 1 = dress shirt, t-shirt, polo, light top worn as main layer
- 2 = sweater, cardigan, light jacket worn OVER a shirt
- 3 = pants, jeans, skirts (BOTTOMS)
- 4 = heavy coat, winter jacket, heavy blazer (OUTERWEAR)

Return ONLY this JSON structure (no markdown, no code blocks, just pure JSON):
{
  "category": "string (use specific terms: 'dress shirt', 't-shirt', 'button-up shirt', 'polo shirt', 'jacket', 'sweater', 'jeans', 'dress pants', 'shorts', 'shoes', etc.)",
  "layerLevel": 0,
  "colorHex": "#000000",
  "style": "casual",
  "weatherSuitability": 5,
  "pattern": "solid"
}

CRITICAL RULES:
1. Return ONLY the JSON object - no markdown, no backticks, no explanations
2. layerLevel must be an integer 0-4, not a string
3. weatherSuitability must be an integer 1-10, not a string
4. colorHex must be the DOMINANT color of the CLOTHING ITEM (not background)
5. pattern must be one of: solid, striped, plaid, checkered, floral, graphic, polka dot, herringbone, houndstooth, paisley, abstract`;

interface ClothingAnalysis {
  category: string;
  layerLevel: number;
  colorHex: string;
  style: string;
  weatherSuitability: number;
  pattern: string;
}

export async function uploadClothingItem(formData: FormData) {
  try {
    const image = formData.get("image") as File;
    const locationName = formData.get("locationName") as string;

    if (!image) {
      return { success: false, error: "No image provided" };
    }

    if (!locationName || locationName.trim() === "") {
      return { success: false, error: "Location name is required" };
    }

    // Save image to public/uploads with unique filename
    const bytes = await image.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const fileExtension = image.name.split(".").pop() || "jpg";
    const uniqueFilename = `${randomUUID()}.${fileExtension}`;
    const uploadPath = join(process.cwd(), "public", "uploads", uniqueFilename);

    await writeFile(uploadPath, buffer);
    const imagePath = `/uploads/${uniqueFilename}`;

    // Check if API key is configured
    if (!process.env.OPENAI_API_KEY) {
      return {
        success: false,
        error: "OpenAI API key not configured. Please add OPENAI_API_KEY to your .env.local file.",
      };
    }

    // Convert image to base64 data URL for OpenAI
    const base64Image = buffer.toString("base64");
    const mimeType = image.type || "image/jpeg";
    const dataUrl = `data:${mimeType};base64,${base64Image}`;

    // Call OpenAI Vision API (GPT-4o)
    let analysisText: string;
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: ANALYSIS_PROMPT,
              },
              {
                type: "image_url",
                image_url: {
                  url: dataUrl,
                },
              },
            ],
          },
        ],
        max_tokens: 500,
        temperature: 0.2,
        response_format: { type: "json_object" },
      });

      analysisText = response.choices[0]?.message?.content || "";

      if (!analysisText) {
        return { success: false, error: "No response from OpenAI vision model" };
      }
    } catch (apiError: any) {
      console.error("OpenAI API error:", apiError);
      return {
        success: false,
        error: `OpenAI API error: ${apiError.message || "Unknown error"}. Please check your API key and account status.`,
      };
    }

    // Parse JSON response (remove any markdown formatting if present)
    let analysisData: ClothingAnalysis;
    try {
      // Remove markdown code blocks if present
      let cleanText = analysisText.replace(/```json\s*/g, "").replace(/```\s*/g, "");

      // Extract JSON object
      const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
      const jsonString = jsonMatch ? jsonMatch[0] : cleanText;

      const rawData = JSON.parse(jsonString);

      // Convert string numbers to actual numbers if needed
      analysisData = {
        category: rawData.category,
        layerLevel: typeof rawData.layerLevel === "string" ? parseInt(rawData.layerLevel) : rawData.layerLevel,
        colorHex: rawData.colorHex,
        style: rawData.style,
        weatherSuitability: typeof rawData.weatherSuitability === "string" ? parseInt(rawData.weatherSuitability) : rawData.weatherSuitability,
        pattern: rawData.pattern || "solid",
      };

      console.log("Parsed and normalized analysis data:", analysisData);
    } catch (parseError) {
      console.error("JSON parse error:", parseError);
      console.error("Raw response:", analysisText);
      return {
        success: false,
        error: `Failed to parse vision model response as JSON. Raw response: ${analysisText.substring(0, 200)}`,
      };
    }

    // Validate the data
    if (
      !analysisData.category ||
      typeof analysisData.layerLevel !== "number" ||
      isNaN(analysisData.layerLevel) ||
      !analysisData.colorHex ||
      !analysisData.style ||
      typeof analysisData.weatherSuitability !== "number" ||
      isNaN(analysisData.weatherSuitability) ||
      !analysisData.pattern
    ) {
      console.error("Validation failed. Received data:", JSON.stringify(analysisData, null, 2));
      return {
        success: false,
        error: `Invalid data structure from vision model. Missing or invalid fields. Received: ${JSON.stringify(analysisData)}`,
      };
    }

    // Insert into database
    const [insertedItem] = await db
      .insert(clothingItems)
      .values({
        imagePath,
        category: analysisData.category,
        layerLevel: analysisData.layerLevel,
        colorHex: analysisData.colorHex,
        style: analysisData.style,
        weatherSuitability: analysisData.weatherSuitability,
        locationName: locationName.trim(),
        pattern: analysisData.pattern,
      })
      .returning();

    return {
      success: true,
      item: insertedItem,
    };
  } catch (error) {
    console.error("Upload error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
}
