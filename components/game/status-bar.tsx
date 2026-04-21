'use client'

import { cn } from '@/lib/utils'
import { Crosshair, Clock, Trophy, Loader2 } from 'lucide-react'

type StatusBarProps = {
  phase: string
  isMyTurn: boolean
  myName: string
  opponentName: string
  winner: string | null
  myId: string
}

export function StatusBar({ phase, isMyTurn, myName, opponentName, winner, myId }: StatusBarProps) {
  const getMessage = () => {
    if (phase === 'waiting') return 'Aguardando oponente entrar na sala...'
    if (phase === 'placing') return 'Posicione seus navios no tabuleiro'
    if (phase === 'finished') {
      return winner === myId ? 'Parabens! Voce venceu!' : `${opponentName} venceu!`
    }
    if (phase === 'battle') {
      return isMyTurn ? 'Seu turno - Ataque o tabuleiro inimigo!' : `Turno de ${opponentName}...`
    }
    return ''
  }

  const getIcon = () => {
    if (phase === 'waiting') return <Loader2 className="w-5 h-5 animate-spin text-primary" />
    if (phase === 'finished') return <Trophy className="w-5 h-5 text-accent" />
    if (phase === 'battle' && isMyTurn) return <Crosshair className="w-5 h-5 text-primary" />
    return <Clock className="w-5 h-5 text-muted-foreground" />
  }

  return (
    <div className={cn(
      'flex items-center justify-center gap-3 px-4 py-3 rounded-lg border transition-all',
      phase === 'battle' && isMyTurn && 'border-primary/50 bg-primary/10 shadow-[0_0_15px_hsl(190_90%_50%/0.15)]',
      phase === 'battle' && !isMyTurn && 'border-border/40 bg-secondary/20',
      phase === 'finished' && winner === myId && 'border-accent/50 bg-accent/10 shadow-[0_0_15px_hsl(35_100%_55%/0.15)]',
      phase === 'finished' && winner !== myId && 'border-destructive/50 bg-destructive/10',
      phase === 'waiting' && 'border-border/40 bg-secondary/20',
      phase === 'placing' && 'border-primary/30 bg-primary/5',
    )}>
      {getIcon()}
      <span className={cn(
        'font-display text-sm tracking-wider',
        phase === 'battle' && isMyTurn && 'text-primary',
        phase === 'finished' && winner === myId && 'text-accent',
      )}>
        {getMessage()}
      </span>
    </div>
  )
}
