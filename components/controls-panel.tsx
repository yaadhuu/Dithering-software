'use client'

import { useState } from 'react'
import { Download, Plus, Trash2, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { type Algorithm, type ColorPalette, defaultPalettes } from '@/lib/dithering'

interface ControlsPanelProps {
  algorithm: Algorithm
  palette: ColorPalette
  parameters: Record<string, number>
  onPaletteChange: (palette: ColorPalette) => void
  onParameterChange: (id: string, value: number) => void
  onExport: () => void
  canExport: boolean
}

export function ControlsPanel({
  algorithm,
  palette,
  parameters,
  onPaletteChange,
  onParameterChange,
  onExport,
  canExport,
}: ControlsPanelProps) {
  const [customColor, setCustomColor] = useState('#FF0000')
  const [showColorPicker, setShowColorPicker] = useState(false)

  const handleAddColor = () => {
    if (palette.colors.includes(customColor)) return
    const newPalette: ColorPalette = {
      ...palette,
      id: 'custom',
      name: 'Custom',
      colors: [...palette.colors, customColor],
    }
    onPaletteChange(newPalette)
  }

  const handleRemoveColor = (colorToRemove: string) => {
    if (palette.colors.length <= 2) return
    const newPalette: ColorPalette = {
      ...palette,
      id: 'custom',
      name: 'Custom',
      colors: palette.colors.filter((c) => c !== colorToRemove),
    }
    onPaletteChange(newPalette)
  }

  return (
    <aside className="w-[280px] bg-card border-l border-border flex flex-col h-full">
      {/* Header */}
      <div className="p-3 border-b border-border">
        <h2 className="text-sm font-semibold text-foreground">Controls</h2>
        <p className="text-[10px] text-muted-foreground mt-0.5">{algorithm.name}</p>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Color Palette Section */}
        <div className="p-3 border-b border-border">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Color Palette
          </Label>

          {/* Preset Palettes */}
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {defaultPalettes.map((p) => (
              <button
                key={p.id}
                onClick={() => onPaletteChange(p)}
                className={cn(
                  'relative h-8 rounded border transition-all duration-150',
                  palette.id === p.id
                    ? 'border-accent ring-1 ring-accent'
                    : 'border-border hover:border-muted-foreground'
                )}
                title={p.name}
              >
                <div
                  className="absolute inset-0.5 rounded-sm overflow-hidden flex"
                  style={{
                    background: `linear-gradient(to right, ${p.colors.slice(0, 4).join(', ')})`,
                  }}
                />
                {palette.id === p.id && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                    <Check className="h-3 w-3 text-white" />
                  </div>
                )}
              </button>
            ))}
          </div>

          {/* Current Palette Swatches */}
          <div className="mt-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] text-muted-foreground">{palette.name}</span>
              <span className="text-[10px] text-muted-foreground">
                {palette.colors.length} colors
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {palette.colors.map((color, idx) => (
                <div key={`${color}-${idx}`} className="relative group">
                  <button
                    className="w-6 h-6 rounded border border-border shadow-sm transition-transform hover:scale-110"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                  {palette.colors.length > 2 && (
                    <button
                      onClick={() => handleRemoveColor(color)}
                      className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-destructive text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                    >
                      <Trash2 className="h-2 w-2" />
                    </button>
                  )}
                </div>
              ))}

              {/* Add Color Button */}
              <div className="relative">
                <button
                  onClick={() => setShowColorPicker(!showColorPicker)}
                  className="w-6 h-6 rounded border border-dashed border-muted-foreground/50 flex items-center justify-center hover:border-accent transition-colors"
                >
                  <Plus className="h-3 w-3 text-muted-foreground" />
                </button>

                {showColorPicker && (
                  <div className="absolute top-8 left-0 z-20 p-2 bg-popover border border-border rounded shadow-lg">
                    <div className="flex gap-1.5">
                      <input
                        type="color"
                        value={customColor}
                        onChange={(e) => setCustomColor(e.target.value)}
                        className="w-8 h-8 rounded cursor-pointer border-0"
                      />
                      <Input
                        value={customColor}
                        onChange={(e) => setCustomColor(e.target.value)}
                        className="w-20 h-8 text-xs font-mono"
                      />
                      <Button size="sm" className="h-8 px-2" onClick={handleAddColor}>
                        Add
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Parameters Section */}
        <div className="p-3">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Algorithm Parameters
          </Label>

          <div className="mt-3 space-y-4">
            {algorithm.parameters.map((param) => {
              const value = parameters[param.id] ?? param.default
              return (
                <div key={param.id}>
                  <div className="flex items-center justify-between mb-1.5">
                    <Label className="text-xs text-foreground">{param.name}</Label>
                    <span className="text-xs font-mono text-muted-foreground w-12 text-right">
                      {param.step < 1 ? value.toFixed(1) : value}
                    </span>
                  </div>
                  <Slider
                    value={[value]}
                    min={param.min}
                    max={param.max}
                    step={param.step}
                    onValueChange={([v]) => onParameterChange(param.id, v)}
                    className="w-full"
                  />
                  <div className="flex justify-between mt-1 text-[9px] text-muted-foreground">
                    <span>{param.min}</span>
                    <span>{param.max}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Export Section */}
      <div className="p-3 border-t border-border">
        <Button
          onClick={onExport}
          disabled={!canExport}
          className="w-full h-9 bg-accent hover:bg-accent/90 text-accent-foreground"
        >
          <Download className="h-4 w-4 mr-2" />
          Export PNG
        </Button>
        <p className="text-[10px] text-muted-foreground text-center mt-2">
          Full resolution output
        </p>
      </div>
    </aside>
  )
}
