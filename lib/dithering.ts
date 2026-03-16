export interface Algorithm {
  id: string
  name: string
  category: string
  description: string
  parameters: Parameter[]
}

export interface Parameter {
  id: string
  name: string
  min: number
  max: number
  default: number
  step: number
}

export interface ColorPalette {
  id: string
  name: string
  colors: string[]
}

export const algorithms: Algorithm[] = [
  // Error Diffusion
  {
    id: 'floyd-steinberg',
    name: 'Floyd-Steinberg',
    category: 'Error Diffusion',
    description: 'Classic error diffusion with serpentine scanning',
    parameters: [
      { id: 'strength', name: 'Diffusion Strength', min: 0, max: 100, default: 100, step: 1 },
      { id: 'threshold', name: 'Threshold', min: 0, max: 255, default: 128, step: 1 },
      { id: 'serpentine', name: 'Serpentine', min: 0, max: 1, default: 1, step: 1 },
    ],
  },
  {
    id: 'atkinson',
    name: 'Atkinson',
    category: 'Error Diffusion',
    description: 'Classic Macintosh-style dithering',
    parameters: [
      { id: 'strength', name: 'Diffusion Strength', min: 0, max: 100, default: 75, step: 1 },
      { id: 'threshold', name: 'Threshold', min: 0, max: 255, default: 128, step: 1 },
      { id: 'contrast', name: 'Contrast', min: 0, max: 200, default: 100, step: 1 },
    ],
  },
  {
    id: 'jarvis-judice-ninke',
    name: 'Jarvis-Judice-Ninke',
    category: 'Error Diffusion',
    description: 'High-quality error diffusion with larger kernel',
    parameters: [
      { id: 'strength', name: 'Diffusion Strength', min: 0, max: 100, default: 100, step: 1 },
      { id: 'threshold', name: 'Threshold', min: 0, max: 255, default: 128, step: 1 },
      { id: 'gamma', name: 'Gamma', min: 0.5, max: 2.5, default: 1.0, step: 0.1 },
    ],
  },
  {
    id: 'stucki',
    name: 'Stucki',
    category: 'Error Diffusion',
    description: 'Balanced error diffusion algorithm',
    parameters: [
      { id: 'strength', name: 'Diffusion Strength', min: 0, max: 100, default: 100, step: 1 },
      { id: 'threshold', name: 'Threshold', min: 0, max: 255, default: 128, step: 1 },
      { id: 'sharpness', name: 'Sharpness', min: 0, max: 100, default: 50, step: 1 },
    ],
  },
  {
    id: 'burkes',
    name: 'Burkes',
    category: 'Error Diffusion',
    description: 'Fast error diffusion variant',
    parameters: [
      { id: 'strength', name: 'Diffusion Strength', min: 0, max: 100, default: 100, step: 1 },
      { id: 'threshold', name: 'Threshold', min: 0, max: 255, default: 128, step: 1 },
      { id: 'noise', name: 'Noise', min: 0, max: 50, default: 0, step: 1 },
    ],
  },
  {
    id: 'sierra',
    name: 'Sierra',
    category: 'Error Diffusion',
    description: 'Three-row Sierra filter',
    parameters: [
      { id: 'strength', name: 'Diffusion Strength', min: 0, max: 100, default: 100, step: 1 },
      { id: 'threshold', name: 'Threshold', min: 0, max: 255, default: 128, step: 1 },
      { id: 'density', name: 'Density', min: 0, max: 100, default: 50, step: 1 },
    ],
  },

  // Ordered Dither
  {
    id: 'bayer-2x2',
    name: 'Bayer 2x2',
    category: 'Ordered Dither',
    description: 'Smallest ordered dither matrix',
    parameters: [
      { id: 'scale', name: 'Pattern Scale', min: 1, max: 8, default: 1, step: 1 },
      { id: 'threshold', name: 'Threshold', min: 0, max: 255, default: 128, step: 1 },
      { id: 'spread', name: 'Spread', min: 0, max: 100, default: 50, step: 1 },
    ],
  },
  {
    id: 'bayer-4x4',
    name: 'Bayer 4x4',
    category: 'Ordered Dither',
    description: 'Classic ordered dithering pattern',
    parameters: [
      { id: 'scale', name: 'Pattern Scale', min: 1, max: 8, default: 1, step: 1 },
      { id: 'threshold', name: 'Threshold', min: 0, max: 255, default: 128, step: 1 },
      { id: 'spread', name: 'Spread', min: 0, max: 100, default: 50, step: 1 },
    ],
  },
  {
    id: 'bayer-8x8',
    name: 'Bayer 8x8',
    category: 'Ordered Dither',
    description: 'Large ordered dithering matrix',
    parameters: [
      { id: 'scale', name: 'Pattern Scale', min: 1, max: 8, default: 1, step: 1 },
      { id: 'threshold', name: 'Threshold', min: 0, max: 255, default: 128, step: 1 },
      { id: 'spread', name: 'Spread', min: 0, max: 100, default: 50, step: 1 },
    ],
  },
  {
    id: 'clustered-dot',
    name: 'Clustered Dot',
    category: 'Ordered Dither',
    description: 'Halftone-style dot clustering',
    parameters: [
      { id: 'dotSize', name: 'Dot Size', min: 2, max: 16, default: 4, step: 1 },
      { id: 'angle', name: 'Angle', min: 0, max: 90, default: 45, step: 5 },
      { id: 'threshold', name: 'Threshold', min: 0, max: 255, default: 128, step: 1 },
    ],
  },

  // Glitch Effects
  {
    id: 'random-noise',
    name: 'Random Noise',
    category: 'Glitch Effects',
    description: 'Pure random threshold dithering',
    parameters: [
      { id: 'intensity', name: 'Noise Intensity', min: 0, max: 100, default: 50, step: 1 },
      { id: 'threshold', name: 'Threshold', min: 0, max: 255, default: 128, step: 1 },
      { id: 'seed', name: 'Random Seed', min: 0, max: 999, default: 42, step: 1 },
    ],
  },
  {
    id: 'scanline-glitch',
    name: 'Scanline Glitch',
    category: 'Glitch Effects',
    description: 'Horizontal scanline corruption effect',
    parameters: [
      { id: 'lineFrequency', name: 'Line Frequency', min: 1, max: 20, default: 4, step: 1 },
      { id: 'offset', name: 'Offset Amount', min: 0, max: 50, default: 10, step: 1 },
      { id: 'corruption', name: 'Corruption', min: 0, max: 100, default: 30, step: 1 },
    ],
  },
  {
    id: 'bit-shift',
    name: 'Bit Shift',
    category: 'Glitch Effects',
    description: 'Simulated bit-level corruption',
    parameters: [
      { id: 'shiftAmount', name: 'Shift Amount', min: 1, max: 7, default: 2, step: 1 },
      { id: 'probability', name: 'Probability', min: 0, max: 100, default: 50, step: 1 },
      { id: 'threshold', name: 'Threshold', min: 0, max: 255, default: 128, step: 1 },
    ],
  },
  {
    id: 'chromatic-aberration',
    name: 'Chromatic Aberration',
    category: 'Glitch Effects',
    description: 'Color channel separation effect',
    parameters: [
      { id: 'separation', name: 'Channel Separation', min: 0, max: 20, default: 5, step: 1 },
      { id: 'threshold', name: 'Threshold', min: 0, max: 255, default: 128, step: 1 },
      { id: 'blend', name: 'Blend Mode', min: 0, max: 100, default: 50, step: 1 },
    ],
  },

  // Patterned
  {
    id: 'halftone-dot',
    name: 'Halftone Dot',
    category: 'Patterned',
    description: 'Classic print halftone dots',
    parameters: [
      { id: 'dotSize', name: 'Dot Size', min: 2, max: 20, default: 6, step: 1 },
      { id: 'angle', name: 'Screen Angle', min: 0, max: 180, default: 45, step: 5 },
      { id: 'contrast', name: 'Contrast', min: 0, max: 200, default: 100, step: 1 },
    ],
  },
  {
    id: 'halftone-line',
    name: 'Halftone Line',
    category: 'Patterned',
    description: 'Linear halftone pattern',
    parameters: [
      { id: 'lineWidth', name: 'Line Width', min: 1, max: 10, default: 3, step: 1 },
      { id: 'angle', name: 'Line Angle', min: 0, max: 180, default: 0, step: 5 },
      { id: 'contrast', name: 'Contrast', min: 0, max: 200, default: 100, step: 1 },
    ],
  },
  {
    id: 'crosshatch',
    name: 'Crosshatch',
    category: 'Patterned',
    description: 'Artistic crosshatching effect',
    parameters: [
      { id: 'density', name: 'Line Density', min: 1, max: 20, default: 8, step: 1 },
      { id: 'thickness', name: 'Line Thickness', min: 1, max: 5, default: 1, step: 1 },
      { id: 'angle', name: 'Primary Angle', min: 0, max: 90, default: 45, step: 5 },
    ],
  },
  {
    id: 'stipple',
    name: 'Stipple',
    category: 'Patterned',
    description: 'Random dot stippling pattern',
    parameters: [
      { id: 'density', name: 'Dot Density', min: 1, max: 100, default: 50, step: 1 },
      { id: 'size', name: 'Dot Size', min: 1, max: 5, default: 1, step: 1 },
      { id: 'variation', name: 'Size Variation', min: 0, max: 100, default: 20, step: 1 },
    ],
  },

  // Special Effects
  {
    id: 'pixelate',
    name: 'Pixelate',
    category: 'Special Effects',
    description: 'Reduce to large pixel blocks',
    parameters: [
      { id: 'blockSize', name: 'Block Size', min: 2, max: 32, default: 8, step: 1 },
      { id: 'threshold', name: 'Threshold', min: 0, max: 255, default: 128, step: 1 },
      { id: 'smooth', name: 'Smoothing', min: 0, max: 100, default: 0, step: 1 },
    ],
  },
  {
    id: 'voronoi',
    name: 'Voronoi',
    category: 'Special Effects',
    description: 'Voronoi cell-based dithering',
    parameters: [
      { id: 'cellCount', name: 'Cell Count', min: 50, max: 500, default: 200, step: 10 },
      { id: 'threshold', name: 'Threshold', min: 0, max: 255, default: 128, step: 1 },
      { id: 'irregularity', name: 'Irregularity', min: 0, max: 100, default: 50, step: 1 },
    ],
  },
  {
    id: 'blue-noise',
    name: 'Blue Noise',
    category: 'Special Effects',
    description: 'High-quality stochastic dithering',
    parameters: [
      { id: 'scale', name: 'Noise Scale', min: 1, max: 8, default: 1, step: 1 },
      { id: 'threshold', name: 'Threshold', min: 0, max: 255, default: 128, step: 1 },
      { id: 'contrast', name: 'Contrast', min: 0, max: 200, default: 100, step: 1 },
    ],
  },
  {
    id: 'riemersma',
    name: 'Riemersma',
    category: 'Special Effects',
    description: 'Hilbert curve error diffusion',
    parameters: [
      { id: 'strength', name: 'Strength', min: 0, max: 100, default: 100, step: 1 },
      { id: 'threshold', name: 'Threshold', min: 0, max: 255, default: 128, step: 1 },
      { id: 'historySize', name: 'History Size', min: 4, max: 32, default: 16, step: 1 },
    ],
  },
]

export const defaultPalettes: ColorPalette[] = [
  {
    id: 'monochrome',
    name: '1-Bit Mono',
    colors: ['#000000', '#FFFFFF'],
  },
  {
    id: 'gameboy',
    name: 'Game Boy',
    colors: ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'],
  },
  {
    id: 'cga',
    name: 'CGA',
    colors: ['#000000', '#55FFFF', '#FF55FF', '#FFFFFF'],
  },
  {
    id: 'c64',
    name: 'C64',
    colors: ['#000000', '#FFFFFF', '#880000', '#AAFFEE', '#CC44CC', '#00CC55', '#0000AA', '#EEEE77', '#DD8855', '#664400', '#FF7777', '#333333', '#777777', '#AAFF66', '#0088FF', '#BBBBBB'],
  },
  {
    id: 'nes',
    name: 'NES',
    colors: ['#000000', '#FCFCFC', '#F8F8F8', '#BCBCBC', '#7C7C7C', '#A4E4FC', '#3CBCFC', '#0078F8', '#0000FC', '#B8B8F8', '#6888FC', '#0058F8', '#0000BC', '#D8B8F8', '#9878F8', '#6844FC'],
  },
  {
    id: 'sepia',
    name: 'Sepia',
    colors: ['#2B1D0E', '#5C4A3D', '#8D7B6C', '#BEA99A', '#EED8C9'],
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    colors: ['#0D0221', '#0F084B', '#26408B', '#FF3864', '#2DE2E6'],
  },
  {
    id: 'forest',
    name: 'Forest',
    colors: ['#1a1c16', '#2d331a', '#475c28', '#6b8c42', '#a5c663'],
  },
]

export function getAlgorithmsByCategory(): Record<string, Algorithm[]> {
  const grouped: Record<string, Algorithm[]> = {}
  for (const algo of algorithms) {
    if (!grouped[algo.category]) {
      grouped[algo.category] = []
    }
    grouped[algo.category].push(algo)
  }
  return grouped
}

export function hexToRgb(hex: string): [number, number, number] {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)]
    : [0, 0, 0]
}

export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('')
}

export function findClosestColor(r: number, g: number, b: number, palette: string[]): [number, number, number] {
  let minDist = Infinity
  let closest: [number, number, number] = [0, 0, 0]

  for (const hex of palette) {
    const [pr, pg, pb] = hexToRgb(hex)
    const dist = Math.pow(r - pr, 2) + Math.pow(g - pg, 2) + Math.pow(b - pb, 2)
    if (dist < minDist) {
      minDist = dist
      closest = [pr, pg, pb]
    }
  }

  return closest
}

// Bayer matrices
const bayer2x2 = [
  [0, 2],
  [3, 1],
]

const bayer4x4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
]

const bayer8x8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
]

export function applyDithering(
  imageData: ImageData,
  algorithmId: string,
  palette: string[],
  params: Record<string, number>
): ImageData {
  const { width, height, data } = imageData
  const output = new ImageData(new Uint8ClampedArray(data), width, height)

  switch (algorithmId) {
    case 'floyd-steinberg':
      applyFloydSteinberg(output, palette, params)
      break
    case 'atkinson':
      applyAtkinson(output, palette, params)
      break
    case 'jarvis-judice-ninke':
      applyJarvisJudiceNinke(output, palette, params)
      break
    case 'stucki':
      applyStucki(output, palette, params)
      break
    case 'burkes':
      applyBurkes(output, palette, params)
      break
    case 'sierra':
      applySierra(output, palette, params)
      break
    case 'bayer-2x2':
      applyBayer(output, palette, params, bayer2x2, 2)
      break
    case 'bayer-4x4':
      applyBayer(output, palette, params, bayer4x4, 4)
      break
    case 'bayer-8x8':
      applyBayer(output, palette, params, bayer8x8, 8)
      break
    case 'clustered-dot':
      applyClusteredDot(output, palette, params)
      break
    case 'random-noise':
      applyRandomNoise(output, palette, params)
      break
    case 'scanline-glitch':
      applyScanlineGlitch(output, palette, params)
      break
    case 'bit-shift':
      applyBitShift(output, palette, params)
      break
    case 'chromatic-aberration':
      applyChromaticAberration(output, palette, params)
      break
    case 'halftone-dot':
      applyHalftoneDot(output, palette, params)
      break
    case 'halftone-line':
      applyHalftoneLine(output, palette, params)
      break
    case 'crosshatch':
      applyCrosshatch(output, palette, params)
      break
    case 'stipple':
      applyStipple(output, palette, params)
      break
    case 'pixelate':
      applyPixelate(output, palette, params)
      break
    case 'voronoi':
      applyVoronoi(output, palette, params)
      break
    case 'blue-noise':
      applyBlueNoise(output, palette, params)
      break
    case 'riemersma':
      applyRiemersma(output, palette, params)
      break
    default:
      applyFloydSteinberg(output, palette, params)
  }

  return output
}

function applyFloydSteinberg(imageData: ImageData, palette: string[], params: Record<string, number>) {
  const { width, height, data } = imageData
  const strength = (params.strength ?? 100) / 100
  const serpentine = params.serpentine ?? 1

  for (let y = 0; y < height; y++) {
    const leftToRight = serpentine ? y % 2 === 0 : true
    const startX = leftToRight ? 0 : width - 1
    const endX = leftToRight ? width : -1
    const step = leftToRight ? 1 : -1

    for (let x = startX; x !== endX; x += step) {
      const idx = (y * width + x) * 4
      const oldR = data[idx]
      const oldG = data[idx + 1]
      const oldB = data[idx + 2]

      const [newR, newG, newB] = findClosestColor(oldR, oldG, oldB, palette)
      data[idx] = newR
      data[idx + 1] = newG
      data[idx + 2] = newB

      const errR = (oldR - newR) * strength
      const errG = (oldG - newG) * strength
      const errB = (oldB - newB) * strength

      distributeError(data, width, height, x + step, y, errR * 7 / 16, errG * 7 / 16, errB * 7 / 16)
      distributeError(data, width, height, x - step, y + 1, errR * 3 / 16, errG * 3 / 16, errB * 3 / 16)
      distributeError(data, width, height, x, y + 1, errR * 5 / 16, errG * 5 / 16, errB * 5 / 16)
      distributeError(data, width, height, x + step, y + 1, errR * 1 / 16, errG * 1 / 16, errB * 1 / 16)
    }
  }
}

function applyAtkinson(imageData: ImageData, palette: string[], params: Record<string, number>) {
  const { width, height, data } = imageData
  const strength = (params.strength ?? 75) / 100

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const oldR = data[idx]
      const oldG = data[idx + 1]
      const oldB = data[idx + 2]

      const [newR, newG, newB] = findClosestColor(oldR, oldG, oldB, palette)
      data[idx] = newR
      data[idx + 1] = newG
      data[idx + 2] = newB

      const errR = (oldR - newR) * strength / 8
      const errG = (oldG - newG) * strength / 8
      const errB = (oldB - newB) * strength / 8

      distributeError(data, width, height, x + 1, y, errR, errG, errB)
      distributeError(data, width, height, x + 2, y, errR, errG, errB)
      distributeError(data, width, height, x - 1, y + 1, errR, errG, errB)
      distributeError(data, width, height, x, y + 1, errR, errG, errB)
      distributeError(data, width, height, x + 1, y + 1, errR, errG, errB)
      distributeError(data, width, height, x, y + 2, errR, errG, errB)
    }
  }
}

function applyJarvisJudiceNinke(imageData: ImageData, palette: string[], params: Record<string, number>) {
  const { width, height, data } = imageData
  const strength = (params.strength ?? 100) / 100

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const oldR = data[idx]
      const oldG = data[idx + 1]
      const oldB = data[idx + 2]

      const [newR, newG, newB] = findClosestColor(oldR, oldG, oldB, palette)
      data[idx] = newR
      data[idx + 1] = newG
      data[idx + 2] = newB

      const errR = (oldR - newR) * strength
      const errG = (oldG - newG) * strength
      const errB = (oldB - newB) * strength

      const kernel = [
        [0, 0, 0, 7, 5],
        [3, 5, 7, 5, 3],
        [1, 3, 5, 3, 1],
      ]
      const divisor = 48

      for (let ky = 0; ky < 3; ky++) {
        for (let kx = 0; kx < 5; kx++) {
          const weight = kernel[ky][kx]
          if (weight > 0) {
            const dx = kx - 2
            const dy = ky
            if (dy === 0 && dx <= 0) continue
            distributeError(data, width, height, x + dx, y + dy, errR * weight / divisor, errG * weight / divisor, errB * weight / divisor)
          }
        }
      }
    }
  }
}

function applyStucki(imageData: ImageData, palette: string[], params: Record<string, number>) {
  const { width, height, data } = imageData
  const strength = (params.strength ?? 100) / 100

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const oldR = data[idx]
      const oldG = data[idx + 1]
      const oldB = data[idx + 2]

      const [newR, newG, newB] = findClosestColor(oldR, oldG, oldB, palette)
      data[idx] = newR
      data[idx + 1] = newG
      data[idx + 2] = newB

      const errR = (oldR - newR) * strength
      const errG = (oldG - newG) * strength
      const errB = (oldB - newB) * strength

      const kernel = [
        [0, 0, 0, 8, 4],
        [2, 4, 8, 4, 2],
        [1, 2, 4, 2, 1],
      ]
      const divisor = 42

      for (let ky = 0; ky < 3; ky++) {
        for (let kx = 0; kx < 5; kx++) {
          const weight = kernel[ky][kx]
          if (weight > 0) {
            const dx = kx - 2
            const dy = ky
            if (dy === 0 && dx <= 0) continue
            distributeError(data, width, height, x + dx, y + dy, errR * weight / divisor, errG * weight / divisor, errB * weight / divisor)
          }
        }
      }
    }
  }
}

function applyBurkes(imageData: ImageData, palette: string[], params: Record<string, number>) {
  const { width, height, data } = imageData
  const strength = (params.strength ?? 100) / 100

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const oldR = data[idx]
      const oldG = data[idx + 1]
      const oldB = data[idx + 2]

      const [newR, newG, newB] = findClosestColor(oldR, oldG, oldB, palette)
      data[idx] = newR
      data[idx + 1] = newG
      data[idx + 2] = newB

      const errR = (oldR - newR) * strength / 32
      const errG = (oldG - newG) * strength / 32
      const errB = (oldB - newB) * strength / 32

      distributeError(data, width, height, x + 1, y, errR * 8, errG * 8, errB * 8)
      distributeError(data, width, height, x + 2, y, errR * 4, errG * 4, errB * 4)
      distributeError(data, width, height, x - 2, y + 1, errR * 2, errG * 2, errB * 2)
      distributeError(data, width, height, x - 1, y + 1, errR * 4, errG * 4, errB * 4)
      distributeError(data, width, height, x, y + 1, errR * 8, errG * 8, errB * 8)
      distributeError(data, width, height, x + 1, y + 1, errR * 4, errG * 4, errB * 4)
      distributeError(data, width, height, x + 2, y + 1, errR * 2, errG * 2, errB * 2)
    }
  }
}

function applySierra(imageData: ImageData, palette: string[], params: Record<string, number>) {
  const { width, height, data } = imageData
  const strength = (params.strength ?? 100) / 100

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const oldR = data[idx]
      const oldG = data[idx + 1]
      const oldB = data[idx + 2]

      const [newR, newG, newB] = findClosestColor(oldR, oldG, oldB, palette)
      data[idx] = newR
      data[idx + 1] = newG
      data[idx + 2] = newB

      const errR = (oldR - newR) * strength / 32
      const errG = (oldG - newG) * strength / 32
      const errB = (oldB - newB) * strength / 32

      distributeError(data, width, height, x + 1, y, errR * 5, errG * 5, errB * 5)
      distributeError(data, width, height, x + 2, y, errR * 3, errG * 3, errB * 3)
      distributeError(data, width, height, x - 2, y + 1, errR * 2, errG * 2, errB * 2)
      distributeError(data, width, height, x - 1, y + 1, errR * 4, errG * 4, errB * 4)
      distributeError(data, width, height, x, y + 1, errR * 5, errG * 5, errB * 5)
      distributeError(data, width, height, x + 1, y + 1, errR * 4, errG * 4, errB * 4)
      distributeError(data, width, height, x + 2, y + 1, errR * 2, errG * 2, errB * 2)
      distributeError(data, width, height, x - 1, y + 2, errR * 2, errG * 2, errB * 2)
      distributeError(data, width, height, x, y + 2, errR * 3, errG * 3, errB * 3)
      distributeError(data, width, height, x + 1, y + 2, errR * 2, errG * 2, errB * 2)
    }
  }
}

function applyBayer(imageData: ImageData, palette: string[], params: Record<string, number>, matrix: number[][], size: number) {
  const { width, height, data } = imageData
  const scale = params.scale ?? 1
  const spread = (params.spread ?? 50) / 100
  const maxVal = size * size

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const threshold = matrix[Math.floor(y / scale) % size][Math.floor(x / scale) % size] / maxVal - 0.5

      const r = data[idx] + threshold * 255 * spread
      const g = data[idx + 1] + threshold * 255 * spread
      const b = data[idx + 2] + threshold * 255 * spread

      const [newR, newG, newB] = findClosestColor(r, g, b, palette)
      data[idx] = newR
      data[idx + 1] = newG
      data[idx + 2] = newB
    }
  }
}

function applyClusteredDot(imageData: ImageData, palette: string[], params: Record<string, number>) {
  const { width, height, data } = imageData
  const dotSize = params.dotSize ?? 4
  const angle = ((params.angle ?? 45) * Math.PI) / 180

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4

      const rx = x * Math.cos(angle) - y * Math.sin(angle)
      const ry = x * Math.sin(angle) + y * Math.cos(angle)
      const dx = (rx % dotSize) / dotSize - 0.5
      const dy = (ry % dotSize) / dotSize - 0.5
      const dist = Math.sqrt(dx * dx + dy * dy)

      const r = data[idx] + (dist - 0.35) * 255
      const g = data[idx + 1] + (dist - 0.35) * 255
      const b = data[idx + 2] + (dist - 0.35) * 255

      const [newR, newG, newB] = findClosestColor(r, g, b, palette)
      data[idx] = newR
      data[idx + 1] = newG
      data[idx + 2] = newB
    }
  }
}

function applyRandomNoise(imageData: ImageData, palette: string[], params: Record<string, number>) {
  const { width, height, data } = imageData
  const intensity = (params.intensity ?? 50) / 100
  const seed = params.seed ?? 42

  const random = seededRandom(seed)

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const noise = (random() - 0.5) * 255 * intensity

      const r = data[idx] + noise
      const g = data[idx + 1] + noise
      const b = data[idx + 2] + noise

      const [newR, newG, newB] = findClosestColor(r, g, b, palette)
      data[idx] = newR
      data[idx + 1] = newG
      data[idx + 2] = newB
    }
  }
}

function applyScanlineGlitch(imageData: ImageData, palette: string[], params: Record<string, number>) {
  const { width, height, data } = imageData
  const freq = params.lineFrequency ?? 4
  const offset = params.offset ?? 10
  const corruption = (params.corruption ?? 30) / 100

  for (let y = 0; y < height; y++) {
    const glitch = y % freq === 0 ? Math.floor((Math.sin(y * 0.1) + 1) * offset) : 0

    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const srcX = Math.min(width - 1, Math.max(0, x + glitch))
      const srcIdx = (y * width + srcX) * 4

      let r = data[srcIdx]
      let g = data[srcIdx + 1]
      let b = data[srcIdx + 2]

      if (Math.random() < corruption && y % freq === 0) {
        r = Math.random() > 0.5 ? 255 : 0
      }

      const [newR, newG, newB] = findClosestColor(r, g, b, palette)
      data[idx] = newR
      data[idx + 1] = newG
      data[idx + 2] = newB
    }
  }
}

function applyBitShift(imageData: ImageData, palette: string[], params: Record<string, number>) {
  const { width, height, data } = imageData
  const shift = params.shiftAmount ?? 2
  const prob = (params.probability ?? 50) / 100

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      let r = data[idx]
      let g = data[idx + 1]
      let b = data[idx + 2]

      if (Math.random() < prob) {
        r = (r >> shift) << shift
        g = (g >> shift) << shift
        b = (b >> shift) << shift
      }

      const [newR, newG, newB] = findClosestColor(r, g, b, palette)
      data[idx] = newR
      data[idx + 1] = newG
      data[idx + 2] = newB
    }
  }
}

function applyChromaticAberration(imageData: ImageData, palette: string[], params: Record<string, number>) {
  const { width, height, data } = imageData
  const sep = params.separation ?? 5
  const originalData = new Uint8ClampedArray(data)

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4

      const rIdx = (y * width + Math.min(width - 1, x + sep)) * 4
      const bIdx = (y * width + Math.max(0, x - sep)) * 4

      const r = originalData[rIdx]
      const g = originalData[idx + 1]
      const b = originalData[bIdx + 2]

      const [newR, newG, newB] = findClosestColor(r, g, b, palette)
      data[idx] = newR
      data[idx + 1] = newG
      data[idx + 2] = newB
    }
  }
}

function applyHalftoneDot(imageData: ImageData, palette: string[], params: Record<string, number>) {
  const { width, height, data } = imageData
  const dotSize = params.dotSize ?? 6
  const angle = ((params.angle ?? 45) * Math.PI) / 180

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4

      const rx = x * Math.cos(angle) - y * Math.sin(angle)
      const ry = x * Math.sin(angle) + y * Math.cos(angle)
      const cx = Math.floor(rx / dotSize) * dotSize + dotSize / 2
      const cy = Math.floor(ry / dotSize) * dotSize + dotSize / 2
      const dist = Math.sqrt(Math.pow(rx - cx, 2) + Math.pow(ry - cy, 2))

      const lum = (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) / 255
      const radius = (1 - lum) * dotSize / 2

      const value = dist < radius ? 0 : 255
      const [newR, newG, newB] = findClosestColor(value, value, value, palette)
      data[idx] = newR
      data[idx + 1] = newG
      data[idx + 2] = newB
    }
  }
}

function applyHalftoneLine(imageData: ImageData, palette: string[], params: Record<string, number>) {
  const { width, height, data } = imageData
  const lineWidth = params.lineWidth ?? 3
  const angle = ((params.angle ?? 0) * Math.PI) / 180

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4

      const ry = x * Math.sin(angle) + y * Math.cos(angle)
      const linePos = ry % (lineWidth * 2)

      const lum = (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) / 255
      const threshold = lum * lineWidth * 2

      const value = linePos < threshold ? 255 : 0
      const [newR, newG, newB] = findClosestColor(value, value, value, palette)
      data[idx] = newR
      data[idx + 1] = newG
      data[idx + 2] = newB
    }
  }
}

function applyCrosshatch(imageData: ImageData, palette: string[], params: Record<string, number>) {
  const { width, height, data } = imageData
  const density = params.density ?? 8
  const angle = ((params.angle ?? 45) * Math.PI) / 180

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const lum = (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) / 255

      const r1 = x * Math.cos(angle) + y * Math.sin(angle)
      const r2 = x * Math.cos(angle + Math.PI / 2) + y * Math.sin(angle + Math.PI / 2)

      const line1 = Math.abs(r1 % density) < 1
      const line2 = Math.abs(r2 % density) < 1

      let value = 255
      if (lum < 0.25 && (line1 || line2)) value = 0
      if (lum < 0.5 && line1 && line2) value = 0
      if (lum < 0.75 && line1) value = 0

      const [newR, newG, newB] = findClosestColor(value, value, value, palette)
      data[idx] = newR
      data[idx + 1] = newG
      data[idx + 2] = newB
    }
  }
}

function applyStipple(imageData: ImageData, palette: string[], params: Record<string, number>) {
  const { width, height, data } = imageData
  const density = (params.density ?? 50) / 100

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const lum = (data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114) / 255

      const threshold = 1 - lum
      const value = Math.random() < threshold * density ? 0 : 255

      const [newR, newG, newB] = findClosestColor(value, value, value, palette)
      data[idx] = newR
      data[idx + 1] = newG
      data[idx + 2] = newB
    }
  }
}

function applyPixelate(imageData: ImageData, palette: string[], params: Record<string, number>) {
  const { width, height, data } = imageData
  const blockSize = params.blockSize ?? 8

  for (let by = 0; by < height; by += blockSize) {
    for (let bx = 0; bx < width; bx += blockSize) {
      let avgR = 0, avgG = 0, avgB = 0, count = 0

      for (let y = by; y < Math.min(by + blockSize, height); y++) {
        for (let x = bx; x < Math.min(bx + blockSize, width); x++) {
          const idx = (y * width + x) * 4
          avgR += data[idx]
          avgG += data[idx + 1]
          avgB += data[idx + 2]
          count++
        }
      }

      avgR /= count
      avgG /= count
      avgB /= count

      const [newR, newG, newB] = findClosestColor(avgR, avgG, avgB, palette)

      for (let y = by; y < Math.min(by + blockSize, height); y++) {
        for (let x = bx; x < Math.min(bx + blockSize, width); x++) {
          const idx = (y * width + x) * 4
          data[idx] = newR
          data[idx + 1] = newG
          data[idx + 2] = newB
        }
      }
    }
  }
}

function applyVoronoi(imageData: ImageData, palette: string[], params: Record<string, number>) {
  const { width, height, data } = imageData
  const cellCount = params.cellCount ?? 200

  const points: { x: number; y: number; r: number; g: number; b: number }[] = []
  for (let i = 0; i < cellCount; i++) {
    const x = Math.floor(Math.random() * width)
    const y = Math.floor(Math.random() * height)
    const idx = (y * width + x) * 4
    points.push({
      x,
      y,
      r: data[idx],
      g: data[idx + 1],
      b: data[idx + 2],
    })
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let minDist = Infinity
      let closest = points[0]

      for (const p of points) {
        const dist = Math.pow(x - p.x, 2) + Math.pow(y - p.y, 2)
        if (dist < minDist) {
          minDist = dist
          closest = p
        }
      }

      const idx = (y * width + x) * 4
      const [newR, newG, newB] = findClosestColor(closest.r, closest.g, closest.b, palette)
      data[idx] = newR
      data[idx + 1] = newG
      data[idx + 2] = newB
    }
  }
}

function applyBlueNoise(imageData: ImageData, palette: string[], params: Record<string, number>) {
  const { width, height, data } = imageData
  const scale = params.scale ?? 1
  const contrast = (params.contrast ?? 100) / 100

  // Generate blue noise pattern
  const noiseSize = 64
  const noise = generateBlueNoise(noiseSize)

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const noiseVal = noise[Math.floor(y / scale) % noiseSize][Math.floor(x / scale) % noiseSize]
      const threshold = (noiseVal - 0.5) * 255 * contrast

      const r = data[idx] + threshold
      const g = data[idx + 1] + threshold
      const b = data[idx + 2] + threshold

      const [newR, newG, newB] = findClosestColor(r, g, b, palette)
      data[idx] = newR
      data[idx + 1] = newG
      data[idx + 2] = newB
    }
  }
}

function applyRiemersma(imageData: ImageData, palette: string[], params: Record<string, number>) {
  const { width, height, data } = imageData
  const strength = (params.strength ?? 100) / 100
  const historySize = params.historySize ?? 16

  const errorHistory: { r: number; g: number; b: number }[] = []
  const weights: number[] = []
  for (let i = 0; i < historySize; i++) {
    weights.push(Math.pow(0.9, i))
    errorHistory.push({ r: 0, g: 0, b: 0 })
  }

  // Simple scanline instead of Hilbert curve for performance
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4

      let errSum = { r: 0, g: 0, b: 0 }
      let weightSum = 0
      for (let i = 0; i < historySize; i++) {
        errSum.r += errorHistory[i].r * weights[i]
        errSum.g += errorHistory[i].g * weights[i]
        errSum.b += errorHistory[i].b * weights[i]
        weightSum += weights[i]
      }

      const r = data[idx] + (errSum.r / weightSum) * strength
      const g = data[idx + 1] + (errSum.g / weightSum) * strength
      const b = data[idx + 2] + (errSum.b / weightSum) * strength

      const [newR, newG, newB] = findClosestColor(r, g, b, palette)
      data[idx] = newR
      data[idx + 1] = newG
      data[idx + 2] = newB

      errorHistory.pop()
      errorHistory.unshift({
        r: data[idx] - newR,
        g: data[idx + 1] - newG,
        b: data[idx + 2] - newB,
      })
    }
  }
}

function distributeError(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  x: number,
  y: number,
  errR: number,
  errG: number,
  errB: number
) {
  if (x < 0 || x >= width || y < 0 || y >= height) return
  const idx = (y * width + x) * 4
  data[idx] = Math.max(0, Math.min(255, data[idx] + errR))
  data[idx + 1] = Math.max(0, Math.min(255, data[idx + 1] + errG))
  data[idx + 2] = Math.max(0, Math.min(255, data[idx + 2] + errB))
}

function seededRandom(seed: number) {
  return function () {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

function generateBlueNoise(size: number): number[][] {
  const noise: number[][] = []
  for (let y = 0; y < size; y++) {
    noise[y] = []
    for (let x = 0; x < size; x++) {
      // Approximate blue noise with high-frequency pattern
      const v1 = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
      const v2 = Math.sin(x * 39.346 + y * 11.135) * 43758.5453
      noise[y][x] = ((v1 % 1 + v2 % 1) / 2 + 1) % 1
    }
  }
  return noise
}
