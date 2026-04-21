'use client'

import { cn } from '@/lib/utils'
import type { ShipType, Orientation, ShipPlacement } from '@/lib/game/types'
import { SHIPS } from '@/lib/game/types'
import { RotateCw, Anchor } from 'lucide-react'
import { Button } from '@/components/ui/button'

type ShipSelectorProps = {
  placedShips: ShipPlacement[]
  selectedShip: ShipType | null
  orientation: Orientation
  onSelectShip: (ship: ShipType) => void
  onRotate: () => void
  onAutoPlace: () => void
  onReady: () => void
  onReset: () => void
}

export function ShipSelector({
  placedShips,
  selectedShip,
  orientation,
  onSelectShip,
  onRotate,
  onAutoPlace,
  onReady,
  onReset,
}: ShipSelectorProps) {
  const allPlaced = placedShips.length === SHIPS.length

  return (
    <div className="flex flex-col gap-3 w-full">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-sm font-bold tracking-wider uppercase text-primary">
          Navios
        </h3>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onRotate}
            className="h-8 gap-1 text-xs border-border/60 hover:border-primary hover:text-primary"
          >
            <RotateCw className="w-3 h-3" />
            {orientation === 'horizontal' ? 'H' : 'V'}
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        {SHIPS.map((ship) => {
          const isPlaced = placedShips.some((p) => p.shipId === ship.id)
          const isSelected = selectedShip?.id === ship.id

          return (
            <button
              key={ship.id}
              onClick={() => !isPlaced && onSelectShip(ship)}
              disabled={isPlaced}
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-md transition-all text-left',
                'border text-sm',
                isPlaced && 'border-primary/30 bg-primary/10 text-muted-foreground',
                isSelected && !isPlaced && 'border-primary bg-primary/20 text-primary shadow-[0_0_10px_hsl(190_90%_50%/0.2)]',
                !isPlaced && !isSelected && 'border-border/40 hover:border-primary/50 text-foreground',
              )}
            >
              <Anchor className={cn('w-4 h-4 shrink-0', isPlaced ? 'text-primary/50' : 'text-primary')} />
              <span className="flex-1 truncate">{ship.name}</span>
              <div className="flex gap-0.5">
                {Array.from({ length: ship.size }).map((_, i) => (
                  <div
                    key={i}
                    className={cn(
                      'w-3 h-3 rounded-[2px]',
                      isPlaced ? 'bg-primary/40' : 'bg-primary/70'
                    )}
                  />
                ))}
              </div>
            </button>
          )
        })}
      </div>

      <div className="flex flex-col gap-2 pt-2">
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onAutoPlace}
            className="flex-1 h-9 text-xs border-border/60 hover:border-accent hover:text-accent"
          >
            Auto Posicionar
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onReset}
            className="flex-1 h-9 text-xs border-border/60 hover:border-destructive hover:text-destructive"
          >
            Limpar
          </Button>
        </div>
        <Button
          onClick={onReady}
          disabled={!allPlaced}
          className={cn(
            'h-10 font-display text-sm tracking-wider uppercase transition-all',
            allPlaced && 'animate-pulse-glow bg-primary text-primary-foreground hover:bg-primary/90',
          )}
        >
          Pronto para Batalha
        </Button>
      </div>
    </div>
  )
}
