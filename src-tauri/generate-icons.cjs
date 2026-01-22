#!/usr/bin/env node

/**
 * Icon Generator for Clock Widget
 * 
 * Creates placeholder PNG icons for Tauri bundling.
 * For production, replace these with professionally designed icons.
 */

const fs = require('fs');
const path = require('path');

// Simple 1x1 transparent PNG (smallest valid PNG)
// In a real project, use proper icon design tools
const PLACEHOLDER_PNG = Buffer.from([
  0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, // PNG signature
  0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52, // IHDR chunk
  0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, // 1x1
  0x08, 0x06, 0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4, 0x89, // RGBA
  0x00, 0x00, 0x00, 0x0A, 0x49, 0x44, 0x41, 0x54, // IDAT chunk
  0x78, 0x9C, 0x63, 0x00, 0x01, 0x00, 0x00, 0x05, 0x00, 0x01,
  0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, 0x44, // IEND chunk
  0xAE, 0x42, 0x60, 0x82
]);

const iconsDir = path.join(__dirname, 'icons');

// Ensure icons directory exists
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// Create placeholder icons
const icons = [
  '32x32.png',
  '128x128.png',
  '128x128@2x.png',
];

icons.forEach(icon => {
  const iconPath = path.join(iconsDir, icon);
  if (!fs.existsSync(iconPath)) {
    fs.writeFileSync(iconPath, PLACEHOLDER_PNG);
    console.log(`Created placeholder: ${icon}`);
  }
});

// Create empty .icns and .ico placeholders
['icon.icns', 'icon.ico'].forEach(icon => {
  const iconPath = path.join(iconsDir, icon);
  if (!fs.existsSync(iconPath)) {
    fs.writeFileSync(iconPath, PLACEHOLDER_PNG);
    console.log(`Created placeholder: ${icon}`);
  }
});

console.log('Icon placeholders created. Replace with real icons for production.');
