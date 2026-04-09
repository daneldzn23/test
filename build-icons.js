import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const iconsDir = path.join(__dirname, 'src/assets/icons');
const outputFile = path.join(__dirname, 'src/components/Icons.tsx');

// SVG attribute mapping from kebab-case to camelCase
const attributeMap = {
  'stop-color': 'stopColor',
  'stop-opacity': 'stopOpacity',
  'fill-rule': 'fillRule',
  'clip-path': 'clipPath',
  'clip-rule': 'clipRule',
  'flood-opacity': 'floodOpacity',
  'flood-color': 'floodColor',
  'lighting-color': 'lightingColor',
  'stroke-dasharray': 'strokeDasharray',
  'stroke-dashoffset': 'strokeDashoffset',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
  'stroke-miterlimit': 'strokeMiterlimit',
  'stroke-opacity': 'strokeOpacity',
  'stroke-width': 'strokeWidth',
  'text-anchor': 'textAnchor',
  'text-decoration': 'textDecoration',
  'text-rendering': 'textRendering',
  'font-family': 'fontFamily',
  'font-size': 'fontSize',
  'font-size-adjust': 'fontSizeAdjust',
  'font-stretch': 'fontStretch',
  'font-style': 'fontStyle',
  'font-variant': 'fontVariant',
  'font-weight': 'fontWeight',
  'paint-order': 'paintOrder',
  'color-interpolation': 'colorInterpolation',
  'color-interpolation-filters': 'colorInterpolationFilters',
  'color-rendering': 'colorRendering',
  'image-rendering': 'imageRendering',
  'shape-rendering': 'shapeRendering',
};

function cleanSvgContent(svgString) {
  let cleaned = svgString;

  // Replace kebab-case attributes with camelCase
  for (const [kebab, camel] of Object.entries(attributeMap)) {
    const regex = new RegExp(`\\b${kebab}=`, 'g');
    cleaned = cleaned.replace(regex, `${camel}=`);
  }

  // Remove style attributes
  cleaned = cleaned.replace(/\s+style="[^"]*"/g, '');

  // Remove foreignObject and div elements
  cleaned = cleaned.replace(/<foreignObject[^>]*>[\s\S]*?<\/foreignObject>/g, '');
  cleaned = cleaned.replace(/<div[^>]*>[\s\S]*?<\/div>/g, '');

  // Escape backticks and template literal syntax
  cleaned = cleaned.replace(/`/g, '\\`');
  cleaned = cleaned.replace(/\$/g, '\\$');

  return cleaned;
}

function fileNameToFunctionName(fileName) {
  let baseName = fileName.replace(/\.svg$/, '');

  // Handle 'ic-' prefix
  if (baseName.toLowerCase().startsWith('ic-') || baseName.toLowerCase().startsWith('ic_')) {
    baseName = baseName.slice(3);
  }

  return (
    'Ic' +
    baseName
      // Remove all special characters except alphanumeric
      .replace(/[^a-zA-Z0-9]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 0)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join('')
  );
}

const files = fs
  .readdirSync(iconsDir)
  .filter(f => f.endsWith('.svg'))
  .sort();

let code = `// Auto-generated icon components from SVG files
// Icons are sized at 16x16 by default

`;

for (const file of files) {
  const filePath = path.join(iconsDir, file);
  const svgContent = fs.readFileSync(filePath, 'utf-8');
  const cleanedSvg = cleanSvgContent(svgContent);
  const functionName = fileNameToFunctionName(file);

  // Remove duplicate width/height attributes
  let finalSvg = cleanedSvg
    .replace(/^<svg/, '<svg width={width} height={height}')
    .replace(/\s+width="[^"]*"/g, '')
    .replace(/\s+height="[^"]*"/g, '')
    .trim();

  code += `export function ${functionName}({ width = 16, height = 16 }: { width?: number; height?: number }) {
  return (
    <>${finalSvg}</>
  );
}

`;
}

fs.writeFileSync(outputFile, code);
console.log(`✓ Generated ${files.length} icons to ${outputFile}`);
