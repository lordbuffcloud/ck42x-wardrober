/**
 * Quick test script for color theory functions
 * Run with: node test-color-theory.js
 */

// Simple color theory implementation for testing
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) throw new Error(`Invalid hex: ${hex}`);
  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  };
}

function rgbToHsl(rgb) {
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

  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hexToHsl(hex) {
  return rgbToHsl(hexToRgb(hex));
}

function hueDifference(h1, h2) {
  const diff = Math.abs(h1 - h2);
  return Math.min(diff, 360 - diff);
}

function isComplementary(hex1, hex2) {
  const hsl1 = hexToHsl(hex1);
  const hsl2 = hexToHsl(hex2);
  const hueDiff = hueDifference(hsl1.h, hsl2.h);
  return hueDiff >= 150 && hueDiff <= 210;
}

function isAnalogous(hex1, hex2) {
  const hsl1 = hexToHsl(hex1);
  const hsl2 = hexToHsl(hex2);
  const hueDiff = hueDifference(hsl1.h, hsl2.h);
  return hueDiff <= 60;
}

function isNeutral(hex) {
  const hsl = hexToHsl(hex);
  return hsl.s < 20;
}

// Test cases
console.log("=== Color Theory Tests ===\n");

console.log("Complementary Colors (opposite, ~180° apart):");
console.log("✓ Red & Cyan:", isComplementary("#FF0000", "#00FFFF"));
console.log("✓ Blue & Orange:", isComplementary("#0000FF", "#FFA500"));
console.log("✓ Green & Magenta:", isComplementary("#00FF00", "#FF00FF"));
console.log("✗ Red & Blue (should be false):", isComplementary("#FF0000", "#0000FF"));

console.log("\nAnalogous Colors (adjacent, ~30° apart):");
console.log("✓ Red & Orange:", isAnalogous("#FF0000", "#FF8800"));
console.log("✓ Blue & Purple:", isAnalogous("#0000FF", "#8800FF"));
console.log("✓ Green & Yellow-Green:", isAnalogous("#00FF00", "#88FF00"));
console.log("✗ Red & Blue (should be false):", isAnalogous("#FF0000", "#0000FF"));

console.log("\nNeutral Colors (low saturation):");
console.log("✓ White:", isNeutral("#FFFFFF"));
console.log("✓ Black:", isNeutral("#000000"));
console.log("✓ Gray:", isNeutral("#808080"));
console.log("✓ Light Gray:", isNeutral("#CCCCCC"));
console.log("✗ Red (should be false):", isNeutral("#FF0000"));
console.log("✗ Blue (should be false):", isNeutral("#0000FF"));

console.log("\n=== Hue Calculations ===\n");
const colors = [
  { name: "Red", hex: "#FF0000" },
  { name: "Orange", hex: "#FFA500" },
  { name: "Yellow", hex: "#FFFF00" },
  { name: "Green", hex: "#00FF00" },
  { name: "Cyan", hex: "#00FFFF" },
  { name: "Blue", hex: "#0000FF" },
  { name: "Magenta", hex: "#FF00FF" },
];

colors.forEach(color => {
  const hsl = hexToHsl(color.hex);
  console.log(`${color.name}: Hue=${Math.round(hsl.h)}°, Saturation=${Math.round(hsl.s)}%, Lightness=${Math.round(hsl.l)}%`);
});

console.log("\n=== Practical Examples ===\n");

// Common clothing colors
const jeans = "#1E3A8A"; // Dark blue
const whiteTee = "#FFFFFF"; // White
const orangeTee = "#FF8800"; // Orange
const graySweater = "#808080"; // Gray
const blackJacket = "#000000"; // Black

console.log("Dark Blue Jeans with:");
console.log(`  White T-shirt: ${isNeutral(whiteTee) ? "✓ Neutral match" : "✗"}`);
console.log(`  Orange T-shirt: ${isComplementary(jeans, orangeTee) ? "✓ Complementary" : isAnalogous(jeans, orangeTee) ? "✓ Analogous" : "✗"}`);
console.log(`  Gray Sweater: ${isNeutral(graySweater) ? "✓ Neutral match" : "✗"}`);
console.log(`  Black Jacket: ${isNeutral(blackJacket) ? "✓ Neutral match" : "✗"}`);

console.log("\n✅ All tests completed!");
