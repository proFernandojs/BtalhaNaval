'use client'

import { cn } from '@/lib/utils'
import type { CellState } from '@/lib/game/types'
import { Target, Droplets } from 'lucide-react'

type ScorePanelProps = {
  myBoard: CellState[][]
  opponentBoard: CellState[][]
  myName: string
  opponentName: string
}

function countStats(board: CellState[][]) {
  let hits = 0
  let misses = 0
  let sunk = 0
  let ships = 0

  for (const row of board) {
    for (const cell of row) {
      if (cell === 'hit') hits++
      if (cell === 'miss') misses++
      if (cell === 'sunk') sunk++
      if (cell === 'ship') ships++
    }
  }
  return { hits, misses, sunk, shipsRemaining: ships }
}

export function ScorePanel({ myBoard, opponentBoard, myName, opponentName }: ScorePanelProps) {
  const myStats = countStats(myBoard)
  const oppStats = countStats(opponentBoard)

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="flex flex-col gap-2 p-3 rounded-lg border border-primary/20 bg-primary/5">
        <span className="font-display text-[10px] tracking-wider uppercase text-primary truncate">{myName}</span>
        <div className="flex gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Target className="w-3 h-3 text-destructive" />
            <span>{myStats.hits + myStats.sunk} acertos</span>
          </div>
          <div className="flex items-center gap-1">
            <Droplets className="w-3 h-3 text-primary" />
            <span>{myStats.shipsRemaining} navios</span>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-2 p-3 rounded-lg border border-accent/20 bg-accent/5">
        <span className="font-display text-[10px] tracking-wider uppercase text-accent truncate">{opponentName}</span>
        <div className="flex gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Target className="w-3 h-3 text-destructive" />
            <span>{oppStats.hits + oppStats.sunk} acertos</span>
          </div>
          <div className="flex items-center gap-1">
            <Droplets className="w-3 h-3 text-primary" />
            <span>{oppStats.shipsRemaining} navios</span>
          </div>
        </div>
      </div>
    </div>
  )
}
