# Outfit Generation Algorithm

## Overview

The outfit generation system combines **layer-based matching** with **color theory** to create coordinated clothing combinations. Each item is used only once per batch to ensure variety.

## Algorithm Flow

```
INPUT: ClothingItem[] + OutfitPreferences
  ↓
STEP 1: Filter by weather & style
  ↓
STEP 2: Organize by layer (0-4)
  ↓
STEP 3: Select Layer 3 (bottoms) as SEED
  ↓
STEP 4: For each bottom, find matching:
  - Layer 0 (base)
  - Layer 1 (mid)
  - Layer 2 (outer)
  - Layer 4 (coat) [optional]
  ↓
STEP 5: Use color theory to match
  ↓
STEP 6: Blacklist used items
  ↓
OUTPUT: Outfit[]
```

## Layer System

```
Layer 4: COAT (optional)
         Heavy outerwear, winter coats
         ↓
Layer 2: OUTER
         Jackets, blazers, cardigans
         ↓
Layer 1: MID
         Shirts, blouses, light sweaters
         ↓
Layer 0: BASE
         Underwear, base layers, thin t-shirts
         ↓
Layer 3: BOTTOM (SEED)
         Pants, jeans, skirts, shorts
```

## Color Theory

### Color Wheel

```
        YELLOW (60°)
           |
    ORANGE |  GREEN
    (30°)  |  (120°)
           |
RED -------|------- CYAN
(0°)       |       (180°)
           |
   MAGENTA |  BLUE
   (300°)  |  (240°)
           |
       VIOLET (270°)
```

### Matching Rules

#### 1. Complementary Colors (~180° apart)
Colors opposite on the color wheel create high contrast combinations.

**Examples:**
- Red (#FF0000) ↔ Cyan (#00FFFF)
- Blue (#0000FF) ↔ Orange (#FFA500)
- Green (#00FF00) ↔ Magenta (#FF00FF)

**Tolerance:** 150° - 210° (±30° from 180°)

#### 2. Analogous Colors (~30° apart)
Colors adjacent on the color wheel create harmonious combinations.

**Examples:**
- Red (#FF0000) ↔ Orange (#FF8800)
- Blue (#0000FF) ↔ Purple (#8800FF)
- Green (#00FF00) ↔ Yellow-Green (#88FF00)

**Tolerance:** 0° - 60°

#### 3. Neutral Colors
Low saturation colors match with everything.

**Examples:**
- White (#FFFFFF)
- Black (#000000)
- Gray (#808080)
- Beige (#F5F5DC)

**Rule:** Saturation < 20% in HSL color space

## Color Conversion

```typescript
HEX → RGB → HSL

#FF0000 → {r: 255, g: 0, b: 0} → {h: 0°, s: 100%, l: 50%}
```

**HSL (Hue, Saturation, Lightness):**
- **Hue**: Position on color wheel (0-360°)
- **Saturation**: Color intensity (0-100%)
- **Lightness**: Brightness (0-100%)

## Used Items Blacklist

### Purpose
Prevent item reuse within a single generation batch.

### Implementation
```typescript
const usedItems = new Set<number>(); // Store item IDs

// Mark item as used
usedItems.add(item.id);

// Check if item is available
if (usedItems.has(item.id)) {
  continue; // Skip this item
}
```

### Lifecycle
- **Created**: At the start of generateOutfits()
- **Updated**: Each time an item is added to an outfit
- **Destroyed**: When generateOutfits() returns
- **Reset**: For each new generation request

## Outfit Structure

```typescript
interface Outfit {
  id: string;              // Unique identifier
  bottom: ClothingItem;     // Layer 3 - SEED (required)
  base?: ClothingItem;      // Layer 0 (optional)
  mid?: ClothingItem;       // Layer 1 (optional)
  outer?: ClothingItem;     // Layer 2 (optional)
  coat?: ClothingItem;      // Layer 4 (optional)
  averageWeather: number;   // Average of all items (1-10)
  style: string;            // Overall style
}
```

## Preferences

```typescript
interface OutfitPreferences {
  weatherSuitability: number;  // Target weather (1-10)
  weatherTolerance?: number;   // Variance allowed (default: 2)
  style: string;               // Preferred style
  maxOutfits?: number;         // Max outfits to generate (default: 10)
}
```

## Example Workflow

### Input
```typescript
{
  weatherSuitability: 5,    // Mild weather
  weatherTolerance: 2,      // 3-7 range OK
  style: "casual",
  maxOutfits: 3
}
```

### Process

1. **Filter**: Weather 3-7, style "casual"
   - Blue jeans (3, casual, weather 5)
   - White t-shirt (0, casual, weather 3)
   - Orange t-shirt (0, casual, weather 3)
   - Gray cardigan (1, casual, weather 6)
   - Blue sweater (1, casual, weather 7)

2. **Seed**: Blue jeans (#1E3A8A - dark blue)

3. **Match**:
   - Base: Orange t-shirt (#FF8800) - **Complementary** to blue ✓
   - Mid: Gray cardigan (#808080) - **Neutral** ✓
   - Mark all as used: {1, 3, 5}

4. **Output**:
   ```typescript
   {
     id: "outfit-1234-1",
     bottom: bluejeans,
     base: orangeTee,
     mid: grayCardigan,
     averageWeather: 5,
     style: "casual"
   }
   ```

## Fallback Strategy

If strict matching produces too few outfits:

1. **generateOutfitsRelaxed()**: Try multiple strategies
2. **Ignore style preference**: Match by weather only
3. **Exclude used items**: Only from previous outfits
4. **Combine results**: Strict + relaxed outfits

## File References

- `lib/color-theory.ts` - Color matching utilities
- `lib/generate-outfits.ts` - Main outfit generation logic
- `app/actions/generate-outfits.ts` - Server action wrapper
- `app/outfits/page.tsx` - UI for outfit generation

## Testing

See `lib/generate-outfits.test.example.ts` for:
- Color theory test cases
- Example usage
- Sample outfit generation
- Algorithm demonstration
