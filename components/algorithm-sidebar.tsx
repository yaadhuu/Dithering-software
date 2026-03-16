'use client'

import { useState } from 'react'
import { Search, ChevronRight } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { cn } from '@/lib/utils'
import { algorithms, getAlgorithmsByCategory, type Algorithm } from '@/lib/dithering'

interface AlgorithmSidebarProps {
  selectedAlgorithm: Algorithm
  onSelectAlgorithm: (algorithm: Algorithm) => void
}

export function AlgorithmSidebar({ selectedAlgorithm, onSelectAlgorithm }: AlgorithmSidebarProps) {
  const [search, setSearch] = useState('')
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({
    'Error Diffusion': true,
    'Ordered Dither': true,
    'Glitch Effects': true,
    'Patterned': true,
    'Special Effects': true,
  })

  const groupedAlgorithms = getAlgorithmsByCategory()

  const filteredGroups = Object.entries(groupedAlgorithms).reduce(
    (acc, [category, algos]) => {
      const filtered = algos.filter(
        (algo) =>
          algo.name.toLowerCase().includes(search.toLowerCase()) ||
          algo.description.toLowerCase().includes(search.toLowerCase())
      )
      if (filtered.length > 0) {
        acc[category] = filtered
      }
      return acc
    },
    {} as Record<string, Algorithm[]>
  )

  const toggleCategory = (category: string) => {
    setOpenCategories((prev) => ({
      ...prev,
      [category]: !prev[category],
    }))
  }

  const categoryOrder = ['Error Diffusion', 'Ordered Dither', 'Glitch Effects', 'Patterned', 'Special Effects']

  return (
    <aside className="w-60 bg-card border-r border-border flex flex-col h-full">
      <div className="p-3 border-b border-border">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search algorithms..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-8 text-sm bg-muted border-border"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="p-2">
          {categoryOrder.map((category) => {
            const categoryAlgorithms = filteredGroups[category]
            if (!categoryAlgorithms) return null

            return (
              <Collapsible
                key={category}
                open={openCategories[category]}
                onOpenChange={() => toggleCategory(category)}
              >
                <CollapsibleTrigger className="flex items-center w-full px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider hover:text-foreground transition-colors">
                  <ChevronRight
                    className={cn(
                      'h-3.5 w-3.5 mr-1.5 transition-transform duration-200',
                      openCategories[category] && 'rotate-90'
                    )}
                  />
                  {category}
                  <span className="ml-auto text-[10px] opacity-60">
                    {categoryAlgorithms.length}
                  </span>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-0.5 ml-3 mt-1">
                  {categoryAlgorithms.map((algo) => (
                    <button
                      key={algo.id}
                      onClick={() => onSelectAlgorithm(algo)}
                      className={cn(
                        'w-full text-left px-2.5 py-1.5 rounded text-sm transition-all duration-150',
                        selectedAlgorithm.id === algo.id
                          ? 'bg-accent text-accent-foreground'
                          : 'text-foreground/80 hover:bg-muted hover:text-foreground'
                      )}
                    >
                      <div className="font-medium">{algo.name}</div>
                      <div className="text-[10px] text-muted-foreground truncate">
                        {algo.description}
                      </div>
                    </button>
                  ))}
                </CollapsibleContent>
              </Collapsible>
            )
          })}

          {Object.keys(filteredGroups).length === 0 && (
            <div className="text-center text-muted-foreground text-sm py-8">
              No algorithms found
            </div>
          )}
        </div>
      </div>

      <div className="p-3 border-t border-border">
        <div className="text-[10px] text-muted-foreground">
          {algorithms.length} algorithms available
        </div>
      </div>
    </aside>
  )
}
