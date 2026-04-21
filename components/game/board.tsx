'use client'

import { useState, useCallback } from 'react'
import { Cell } from './cell'
import type { CellState, ShipType, Orientation } from '@/lib/game/types'
import { BOARD_SIZE } from '@/lib/game/types'
import { cn } from '@/lib/utils'

type BoardProps = {
  board: CellState[][]
  isOwn: boolean
  onCellClick?: (row: number, col: number) => void
  disabled?: boolean
  placingShip?: ShipType | null
  placingOrientation?: Orientation
  label: string
  compact?: boolean
}

export function Board({
  board,
  isOwn,
  onCellClick,
  disabled = false,
  placingShip = null,
  placingOrientation = 'horizontal',
  label,
  compact = false,
}: BoardProps) {
  const [hoveredCell, setHoveredCell] = useState<{ row: number; col: number } | null>(null)

  const getHoveredCells = useCallback(() => {
    if (!placingShip || !hoveredCell) return new Set<string>()
    const cells = new Set<string>()
    for (let i = 0; i < placingShip.size; i++) {
      const r = placingOrientation === 'vertical' ? hoveredCell.row + i : hoveredCell.row
      const c = placingOrientation === 'horizontal' ? hoveredCell.col + i : hoveredCell.col
      if (r < BOARD_SIZE && c < BOARD_SIZE) {
        cells.add(`${r}-${c}`)
      }
    }
    return cells
  }, [placingShip, hoveredCell, placingOrientation])

  const isValidPlacement = useCallback(() => {
    if (!placingShip || !hoveredCell) return true
    for (let i = 0; i < placingShip.size; i++) {
      const r = placingOrientation === 'vertical' ? hoveredCell.row + i : hoveredCell.row
      const c = placingOrientation === 'horizontal' ? hoveredCell.col + i : hoveredCell.col
      if (r >= BOARD_SIZE || c >= BOARD_SIZE || board[r]?.[c] === 'ship') {
        return false
      }
    }
    return true
  }, [placingShip, hoveredCell, placingOrientation, board])

  const hoveredCells = getHoveredCells()
  const validPlacement = isValidPlacement()

  const colLabels = Array.from({ length: BOARD_SIZE }, (_, i) => String.fromCharCode(65 + i))
  const rowLabels = Array.from({ length: BOARD_SIZE }, (_, i) => String(i + 1))

  return (
    <div className="flex flex-col items-center gap-2">
      <h3 className={cn(
        'font-display font-bold tracking-wider uppercase text-primary',
        compact ? 'text-xs' : 'text-sm'
      )}>
        {label}
      </h3>
      <div className="relative">
        <div className="flex">
          <div className={cn('flex flex-col justify-around pr-1', compact ? 'text-[8px]' : 'text-[10px]')}>
            <div className={compact ? 'h-3' : 'h-4'} />
            {rowLabels.map((label) => (
              <div key={label} className={cn(
                'flex items-center justify-center text-muted-foreground font-mono',
                compact ? 'h-5 w-3' : 'h-7 w-4 sm:h-8'
              )}>
                {label}
              </div>
            ))}
          </div>
          <div>
            <div className={cn('grid gap-[1px]', compact ? 'mb-[1px]' : 'mb-[2px]')} style={{ gridTemplateColumns: `repeat(${BOARD_SIZE}, 1fr)` }}>
              {colLabels.map((label) => (
                <div key={label} className={cn(
                  'flex items-center justify-center text-muted-foreground font-mono',
                  compact ? 'text-[8px] h-3' : 'text-[10px] h-4'
                )}>
                  {label}
                </div>
              ))}
            </div>
            <div
              className={cn(
                'grid gap-[1px] rounded-md overflow-hidden border border-border/60 p-[1px]',
                'bg-gradient-to-br from-secondary/20 to-background'
              )}
              style={{ gridTemplateColumns: `repeat(${BOARD_SIZE}, 1fr)` }}
              onMouseLeave={() => setHoveredCell(null)}
            >
              {board.map((row, rowIdx) =>
                row.map((cell, colIdx) => (
                  <div
                    key={`${rowIdx}-${colIdx}`}
                    className={compact ? 'w-5 h-5' : 'w-7 h-7 sm:w-8 sm:h-8'}
                    onMouseEnter={() => setHoveredCell({ row: rowIdx, col: colIdx })}
                  >
                    <Cell
                      state={cell}
                      isOwn={isOwn}
                      row={rowIdx}
                      col={colIdx}
                      isHovering={hoveredCells.has(`${rowIdx}-${colIdx}`)}
                      isValid={validPlacement}
                      onClick={onCellClick ? () => onCellClick(rowIdx, colIdx) : undefined}
                      disabled={disabled}
                    />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
