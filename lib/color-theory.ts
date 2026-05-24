/**
 * Color theory utilities for outfit matching
 */

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface HSL {
  h: number;
  s: number;
  l: number;
}

/**
 * Convert hex color to RGB
 */
export function hexToRgb(hex: string): RGB {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  };
}

/**
 * Convert RGB to HSL
 */
export function rgbToHsl(rgb: RGB): HSL {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return {
    h: h * 360,
    s: s * 100,
    l: l * 100,
  };
}

/**
 * Convert hex to HSL
 */
export function hexToHsl(hex: string): HSL {
  return rgbToHsl(hexToRgb(hex));
}

/**
 * Calculate the difference between two hues (0-360)
 */
function hueDifference(h1: number, h2: number): number {
  const diff = Math.abs(h1 - h2);
  return Math.min(diff, 360 - diff);
}

/**
 * Check if two colors are complementary (opposite on color wheel, ~180 degrees apart)
 * Tolerance: 30 degrees
 */
export function isComplementary(hex1: string, hex2: string): boolean {
  const hsl1 = hexToHsl(hex1);
  const hsl2 = hexToHsl(hex2);

  const hueDiff = hueDifference(hsl1.h, hsl2.h);

  // Complementary colors are roughly 180 degrees apart (±30 degrees tolerance)
  return hueDiff >= 150 && hueDiff <= 210;
}

/**
 * Check if two colors are analogous (adjacent on color wheel, ~30 degrees apart)
 * Tolerance: 60 degrees total range (within 60 degrees)
 */
export function isAnalogous(hex1: string, hex2: string): boolean {
  const hsl1 = hexToHsl(hex1);
  const hsl2 = hexToHsl(hex2);

  const hueDiff = hueDifference(hsl1.h, hsl2.h);

  // Analogous colors are within 60 degrees of each other
  return hueDiff <= 60;
}

/**
 * Check if two colors match using either complementary or analogous color theory
 */
export function colorsMatch(hex1: string, hex2: string): boolean {
  try {
    return isComplementary(hex1, hex2) || isAnalogous(hex1, hex2);
  } catch (error) {
    console.error("Error matching colors:", error);
    return false;
  }
}

/**
 * Check if a color is neutral (low saturation)
 * Neutral colors go with almost anything
 */
export function isNeutralColor(hex: string): boolean {
  try {
    const hsl = hexToHsl(hex);
    // Neutral if saturation is less than 20%
    return hsl.s < 20;
  } catch (error) {
    console.error("Error checking neutral color:", error);
    return false;
  }
}

/**
 * Enhanced color matching that considers neutral colors
 */
export function colorsMatchEnhanced(hex1: string, hex2: string): boolean {
  try {
    // If either color is neutral, they match
    if (isNeutralColor(hex1) || isNeutralColor(hex2)) {
      return true;
    }

    // Otherwise use standard color theory
    return colorsMatch(hex1, hex2);
  } catch (error) {
    console.error("Error in enhanced color matching:", error);
    return false;
  }
}
