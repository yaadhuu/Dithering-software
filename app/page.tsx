'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import { AlgorithmSidebar } from '@/components/algorithm-sidebar'
import { ImageCanvas } from '@/components/image-canvas'
import { ControlsPanel } from '@/components/controls-panel'
import {
  algorithms,
  defaultPalettes,
  applyDithering,
  type Algorithm,
  type ColorPalette,
} from '@/lib/dithering'

export default function DitheringApp() {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<Algorithm>(algorithms[0])
  const [selectedPalette, setSelectedPalette] = useState<ColorPalette>(defaultPalettes[0])
  const [parameters, setParameters] = useState<Record<string, number>>(() => {
    const defaults: Record<string, number> = {}
    algorithms[0].parameters.forEach((p) => {
      defaults[p.id] = p.default
    })
    return defaults
  })

  const [originalImage, setOriginalImage] = useState<HTMLImageElement | null>(null)
  const [originalImageData, setOriginalImageData] = useState<ImageData | null>(null)
  const [ditheredImageData, setDitheredImageData] = useState<ImageData | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)

  const processingTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Handle algorithm selection
  const handleSelectAlgorithm = useCallback((algorithm: Algorithm) => {
    setSelectedAlgorithm(algorithm)
    const defaults: Record<string, number> = {}
    algorithm.parameters.forEach((p) => {
      defaults[p.id] = p.default
    })
    setParameters(defaults)
  }, [])

  // Handle image load
  const handleImageLoad = useCallback((image: HTMLImageElement) => {
    setOriginalImage(image)

    // Extract image data
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.drawImage(image, 0, 0)
      const imageData = ctx.getImageData(0, 0, image.width, image.height)
      setOriginalImageData(imageData)
    }
  }, [])

  // Handle parameter change
  const handleParameterChange = useCallback((id: string, value: number) => {
    setParameters((prev) => ({ ...prev, [id]: value }))
  }, [])

  // Apply dithering effect with debounce
  useEffect(() => {
    if (!originalImageData) return

    // Clear any pending processing
    if (processingTimeoutRef.current) {
      clearTimeout(processingTimeoutRef.current)
    }

    setIsProcessing(true)

    // Debounce the processing
    processingTimeoutRef.current = setTimeout(() => {
      try {
        const result = applyDithering(
          originalImageData,
          selectedAlgorithm.id,
          selectedPalette.colors,
          parameters
        )
        setDitheredImageData(result)
      } catch (error) {
        console.error('Dithering error:', error)
      }
      setIsProcessing(false)
    }, 50)

    return () => {
      if (processingTimeoutRef.current) {
        clearTimeout(processingTimeoutRef.current)
      }
    }
  }, [originalImageData, selectedAlgorithm, selectedPalette, parameters])

  // Export functionality
  const handleExport = useCallback(() => {
    if (!ditheredImageData) return

    const canvas = document.createElement('canvas')
    canvas.width = ditheredImageData.width
    canvas.height = ditheredImageData.height
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.putImageData(ditheredImageData, 0, 0)

    const link = document.createElement('a')
    link.download = `dithered-${selectedAlgorithm.id}-${Date.now()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }, [ditheredImageData, selectedAlgorithm])

  return (
    <div className="h-screen w-screen flex flex-col bg-background text-foreground overflow-hidden">
      {/* Header */}
      <header className="h-11 border-b border-border flex items-center px-4 bg-card shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-accent flex items-center justify-center">
            <svg
              viewBox="0 0 16 16"
              fill="none"
              className="w-3 h-3 text-accent-foreground"
            >
              <rect x="1" y="1" width="3" height="3" fill="currentColor" />
              <rect x="6" y="1" width="3" height="3" fill="currentColor" opacity="0.6" />
              <rect x="11" y="1" width="3" height="3" fill="currentColor" />
              <rect x="1" y="6" width="3" height="3" fill="currentColor" opacity="0.6" />
              <rect x="6" y="6" width="3" height="3" fill="currentColor" />
              <rect x="11" y="6" width="3" height="3" fill="currentColor" opacity="0.6" />
              <rect x="1" y="11" width="3" height="3" fill="currentColor" />
              <rect x="6" y="11" width="3" height="3" fill="currentColor" opacity="0.6" />
              <rect x="11" y="11" width="3" height="3" fill="currentColor" />
            </svg>
          </div>
          <span className="font-semibold text-sm">Dither Studio</span>
        </div>

        <div className="ml-auto flex items-center gap-4 text-xs text-muted-foreground">
          <span>
            Algorithm: <span className="text-foreground">{selectedAlgorithm.name}</span>
          </span>
          <span>
            Palette: <span className="text-foreground">{selectedPalette.name}</span>
          </span>
          {originalImage && (
            <span>
              Image: <span className="text-foreground">{originalImage.width}×{originalImage.height}</span>
            </span>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex min-h-0">
        {/* Left Sidebar - Algorithm Selection */}
        <AlgorithmSidebar
          selectedAlgorithm={selectedAlgorithm}
          onSelectAlgorithm={handleSelectAlgorithm}
        />

        {/* Center - Image Canvas */}
        <ImageCanvas
          originalImage={originalImage}
          ditheredImageData={ditheredImageData}
          onImageLoad={handleImageLoad}
          isProcessing={isProcessing}
        />

        {/* Right Panel - Controls */}
        <ControlsPanel
          algorithm={selectedAlgorithm}
          palette={selectedPalette}
          parameters={parameters}
          onPaletteChange={setSelectedPalette}
          onParameterChange={handleParameterChange}
          onExport={handleExport}
          canExport={!!ditheredImageData}
        />
      </div>
    </div>
  )
}
