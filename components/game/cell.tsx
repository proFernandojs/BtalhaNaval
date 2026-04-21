'use client'

import { cn } from '@/lib/utils'
import type { CellState } from '@/lib/game/types'

type CellProps = {
  state: CellState
  isOwn: boolean
  isHovering?: boolean
  isValid?: boolean
  onClick?: () => void
  disabled?: boolean
  row: number
  col: number
}

export function Cell({
  state,
  isOwn,
  isHovering = false,
  isValid = true,
  onClick,
  disabled = false,
  row,
  col,
}: CellProps) {
  const isClickable = !disabled && onClick && state !== 'hit' && state !== 'miss' && state !== 'sunk'

  return (
    <button
      onClick={isClickable ? onClick : undefined}
      disabled={disabled || !isClickable}
      aria-label={`Celula ${String.fromCharCode(65 + col)}${row + 1}: ${getCellLabel(state, isOwn)}`}
      className={cn(
        'relative w-full aspect-square rounded-sm transition-all duration-200 border',
        'flex items-center justify-center text-xs font-bold',
        getCellStyle(state, isOwn),
        isHovering && isValid && 'bg-primary/30 border-primary',
        isHovering && !isValid && 'bg-destructive/30 border-destructive',
        isClickable && 'cursor-crosshair hover:border-primary hover:shadow-[0_0_10px_hsl(190_90%_50%/0.4)]',
        !isClickable && 'cursor-default',
      )}
    >
      {state === 'hit' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-3/5 h-3/5 rounded-full bg-destructive animate-pulse" />
          <span className="absolute text-destructive-foreground font-bold text-[10px] sm:text-xs">X</span>
        </div>
      )}
      {state === 'miss' && (
        <div className="w-2/5 h-2/5 rounded-full bg-muted-foreground/40" />
      )}
      {state === 'sunk' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-3/5 h-3/5 rounded-full bg-destructive" />
          <span className="absolute text-destructive-foreground font-bold text-[10px] sm:text-xs">X</span>
        </div>
      )}
      {state === 'ship' && isOwn && (
        <div className="w-4/5 h-4/5 rounded-sm bg-primary/60 border border-primary/40" />
      )}
    </button>
  )
}

function getCellStyle(state: CellState, isOwn: boolean): string {
  switch (state) {
    case 'empty':
      return 'bg-secondary/30 border-border/40 hover:bg-secondary/50'
    case 'ship':
      return isOwn
        ? 'bg-primary/20 border-primary/30'
        : 'bg-secondary/30 border-border/40'
    case 'hit':
      return 'bg-destructive/20 border-destructive/50'
    case 'miss':
      return 'bg-muted/40 border-muted-foreground/20'
    case 'sunk':
      return 'bg-destructive/30 border-destructive/60'
    default:
      return 'bg-secondary/30 border-border/40'
  }
}

function getCellLabel(state: CellState, isOwn: boolean): string {
  switch (state) {
    case 'empty': return 'Vazio'
    case 'ship': return isOwn ? 'Navio' : 'Vazio'
    case 'hit': return 'Acertou'
    case 'miss': return 'Errou'
    case 'sunk': return 'Afundou'
    default: return 'Vazio'
  }
}
