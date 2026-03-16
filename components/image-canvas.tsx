'use client'

import { useRef, useEffect, useState, useCallback } from 'react'
import { Upload, ZoomIn, ZoomOut, RotateCcw, Move } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface ImageCanvasProps {
  originalImage: HTMLImageElement | null
  ditheredImageData: ImageData | null
  onImageLoad: (image: HTMLImageElement) => void
  isProcessing: boolean
}

export function ImageCanvas({
  originalImage,
  ditheredImageData,
  onImageLoad,
  isProcessing,
}: ImageCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const originalCanvasRef = useRef<HTMLCanvasElement>(null)
  const ditheredCanvasRef = useRef<HTMLCanvasElement>(null)
  const [sliderPosition, setSliderPosition] = useState(50)
  const [isDragging, setIsDragging] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)
  const [lastPanPoint, setLastPanPoint] = useState({ x: 0, y: 0 })
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = useCallback(
    (file: File) => {
      if (!file.type.startsWith('image/')) return

      const reader = new FileReader()
      reader.onload = (e) => {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.onload = () => onImageLoad(img)
        img.src = e.target?.result as string
      }
      reader.readAsDataURL(file)
    },
    [onImageLoad]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      const file = e.dataTransfer.files[0]
      if (file) handleFileSelect(file)
    },
    [handleFileSelect]
  )

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleSliderMove = useCallback(
    (clientX: number) => {
      if (!containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const x = clientX - rect.left
      const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100))
      setSliderPosition(percentage)
    },
    []
  )

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      setIsPanning(true)
      setLastPanPoint({ x: e.clientX, y: e.clientY })
      return
    }

    const target = e.target as HTMLElement
    if (target.closest('.slider-handle')) {
      setIsDragging(true)
      handleSliderMove(e.clientX)
    }
  }

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (isDragging) {
        handleSliderMove(e.clientX)
      } else if (isPanning) {
        const dx = e.clientX - lastPanPoint.x
        const dy = e.clientY - lastPanPoint.y
        setPan((prev) => ({ x: prev.x + dx, y: prev.y + dy }))
        setLastPanPoint({ x: e.clientX, y: e.clientY })
      }
    },
    [isDragging, isPanning, lastPanPoint, handleSliderMove]
  )

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
    setIsPanning(false)
  }, [])

  useEffect(() => {
    if (isDragging || isPanning) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
      return () => {
        window.removeEventListener('mousemove', handleMouseMove)
        window.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [isDragging, isPanning, handleMouseMove, handleMouseUp])

  // Draw original image
  useEffect(() => {
    if (!originalImage || !originalCanvasRef.current) return

    const canvas = originalCanvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = originalImage.width
    canvas.height = originalImage.height
    ctx.drawImage(originalImage, 0, 0)
  }, [originalImage])

  // Draw dithered image
  useEffect(() => {
    if (!ditheredImageData || !ditheredCanvasRef.current) return

    const canvas = ditheredCanvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = ditheredImageData.width
    canvas.height = ditheredImageData.height
    ctx.putImageData(ditheredImageData, 0, 0)
  }, [ditheredImageData])

  const handleZoomIn = () => setZoom((z) => Math.min(z * 1.25, 5))
  const handleZoomOut = () => setZoom((z) => Math.max(z / 1.25, 0.25))
  const handleReset = () => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  const canvasWidth = originalImage?.width || 800
  const canvasHeight = originalImage?.height || 600

  return (
    <div className="flex-1 flex flex-col bg-background overflow-hidden">
      {/* Toolbar */}
      <div className="h-10 border-b border-border flex items-center px-3 gap-2 bg-card">
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="h-3.5 w-3.5 mr-1.5" />
          Load Image
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
        />

        <div className="h-4 w-px bg-border mx-1" />

        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={handleZoomOut}>
          <ZoomOut className="h-3.5 w-3.5" />
        </Button>
        <span className="text-xs text-muted-foreground w-12 text-center">
          {Math.round(zoom * 100)}%
        </span>
        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={handleZoomIn}>
          <ZoomIn className="h-3.5 w-3.5" />
        </Button>
        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={handleReset}>
          <RotateCcw className="h-3.5 w-3.5" />
        </Button>

        <div className="h-4 w-px bg-border mx-1" />

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Move className="h-3.5 w-3.5" />
          <span>Alt + Drag to pan</span>
        </div>

        {isProcessing && (
          <div className="ml-auto flex items-center gap-2 text-xs text-accent">
            <div className="h-2 w-2 rounded-full bg-accent animate-pulse" />
            Processing...
          </div>
        )}
      </div>

      {/* Canvas Area */}
      <div
        ref={containerRef}
        className="flex-1 relative overflow-hidden bg-[#0a0a0b]"
        style={{
          backgroundImage: `
            linear-gradient(45deg, #151517 25%, transparent 25%),
            linear-gradient(-45deg, #151517 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, #151517 75%),
            linear-gradient(-45deg, transparent 75%, #151517 75%)
          `,
          backgroundSize: '20px 20px',
          backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
        }}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onMouseDown={handleMouseDown}
      >
        {!originalImage ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="w-64 h-48 border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center bg-card/50 backdrop-blur-sm">
              <Upload className="h-10 w-10 text-muted-foreground mb-3" />
              <p className="text-sm text-foreground font-medium">Drop an image here</p>
              <p className="text-xs text-muted-foreground mt-1">or click Load Image above</p>
            </div>
          </div>
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: 'center',
              cursor: isPanning ? 'grabbing' : 'default',
            }}
          >
            <div
              className="relative"
              style={{ width: canvasWidth, height: canvasHeight }}
            >
              {/* Original Image (Left side) */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
              >
                <canvas
                  ref={originalCanvasRef}
                  className="w-full h-full"
                  style={{ imageRendering: zoom > 1 ? 'pixelated' : 'auto' }}
                />
                <div className="absolute top-3 left-3 px-2 py-1 bg-black/70 rounded text-[10px] font-medium text-white uppercase tracking-wider">
                  Original
                </div>
              </div>

              {/* Dithered Image (Right side) */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 0 0 ${sliderPosition}%)` }}
              >
                <canvas
                  ref={ditheredCanvasRef}
                  className="w-full h-full"
                  style={{ imageRendering: zoom > 1 ? 'pixelated' : 'auto' }}
                />
                <div className="absolute top-3 right-3 px-2 py-1 bg-black/70 rounded text-[10px] font-medium text-white uppercase tracking-wider">
                  Dithered
                </div>
              </div>

              {/* Comparison Slider */}
              <div
                className="slider-handle absolute top-0 bottom-0 w-1 bg-white/90 cursor-ew-resize z-10"
                style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
              >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white shadow-lg flex items-center justify-center">
                  <div className="flex gap-0.5">
                    <div className="w-0.5 h-3 bg-gray-600 rounded-full" />
                    <div className="w-0.5 h-3 bg-gray-600 rounded-full" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="h-6 border-t border-border flex items-center px-3 text-[10px] text-muted-foreground bg-card gap-4">
        {originalImage && (
          <>
            <span>
              {originalImage.width} × {originalImage.height} px
            </span>
            <span>Zoom: {Math.round(zoom * 100)}%</span>
            <span>Slider: {Math.round(sliderPosition)}%</span>
          </>
        )}
      </div>
    </div>
  )
}
