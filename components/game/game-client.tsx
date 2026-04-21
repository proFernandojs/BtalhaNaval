'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import useSWR from 'swr'
import { Board } from './board'
import { ShipSelector } from './ship-selector'
import { StatusBar } from './status-bar'
import { ScorePanel } from './score-panel'
import { Button } from '@/components/ui/button'
import type { GameState, ShipType, Orientation, ShipPlacement, PlayerBoard } from '@/lib/game/types'
import { SHIPS, BOARD_SIZE, createEmptyBoard } from '@/lib/game/types'
import { canPlaceShip, placeShip, autoPlaceShips, getOpponentView } from '@/lib/game/logic'
import { cn } from '@/lib/utils'
import { ArrowLeft, HelpCircle, Volume2, VolumeX } from 'lucide-react'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

type GameClientProps = {
  gameCode: string
}

export function GameClient({ gameCode }: GameClientProps) {
  const router = useRouter()
  const [playerId, setPlayerId] = useState<string>('')
  const [playerName, setPlayerName] = useState<string>('')
  const [board, setBoard] = useState<PlayerBoard>(createEmptyBoard())
  const [placedShips, setPlacedShips] = useState<ShipPlacement[]>([])
  const [selectedShip, setSelectedShip] = useState<ShipType | null>(SHIPS[0])
  const [orientation, setOrientation] = useState<Orientation>('horizontal')
  const [isReady, setIsReady] = useState(false)
  const [attackResult, setAttackResult] = useState<{ row: number; col: number; result: string } | null>(null)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const lastPhaseRef = useRef<string>('')

  useEffect(() => {
    const id = localStorage.getItem('playerId') || ''
    const name = localStorage.getItem('playerName') || ''
    setPlayerId(id)
    setPlayerName(name)

    if (!id || !name) {
      router.push('/')
    }
  }, [router])

  const { data, error, mutate } = useSWR(
    playerId ? `/api/game?code=${gameCode}` : null,
    fetcher,
    { refreshInterval: 1500, revalidateOnFocus: true }
  )

  const gameState: GameState | null = data?.gameState || null

  const isPlayer1 = gameState?.player1?.id === playerId
  const myData = isPlayer1 ? gameState?.player1 : gameState?.player2
  const opponentData = isPlayer1 ? gameState?.player2 : gameState?.player1
  const isMyTurn = gameState?.currentTurn === playerId

  // Play sound effects
  const playSound = useCallback((type: 'hit' | 'miss' | 'sunk' | 'splash') => {
    if (!soundEnabled) return
    // Use Web Audio API for simple sound effects
    try {
      const ctx = new AudioContext()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)

      switch (type) {
        case 'hit':
          osc.frequency.value = 300
          osc.type = 'sawtooth'
          gain.gain.value = 0.15
          break
        case 'miss':
          osc.frequency.value = 150
          osc.type = 'sine'
          gain.gain.value = 0.1
          break
        case 'sunk':
          osc.frequency.value = 500
          osc.type = 'square'
          gain.gain.value = 0.12
          break
        case 'splash':
          osc.frequency.value = 200
          osc.type = 'sine'
          gain.gain.value = 0.08
          break
      }

      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3)
      osc.start()
      osc.stop(ctx.currentTime + 0.3)
    } catch {
      // Audio not supported
    }
  }, [soundEnabled])

  // Track phase changes
  useEffect(() => {
    if (gameState?.phase && gameState.phase !== lastPhaseRef.current) {
      if (gameState.phase === 'battle' && lastPhaseRef.current === 'placing') {
        playSound('splash')
      }
      lastPhaseRef.current = gameState.phase
    }
  }, [gameState?.phase, playSound])

  const handlePlaceShip = useCallback((row: number, col: number) => {
    if (!selectedShip || isReady) return

    if (canPlaceShip(board, row, col, selectedShip, orientation)) {
      const newBoard = placeShip(board, row, col, selectedShip, orientation)
      const newPlacement: ShipPlacement = {
        shipId: selectedShip.id,
        row,
        col,
        orientation,
      }
      setBoard(newBoard)
      const newPlacedShips = [...placedShips, newPlacement]
      setPlacedShips(newPlacedShips)

      // Select next unplaced ship
      const nextShip = SHIPS.find((s) => !newPlacedShips.some((p) => p.shipId === s.id))
      setSelectedShip(nextShip || null)
      playSound('splash')
    }
  }, [selectedShip, isReady, board, orientation, placedShips, playSound])

  const handleAutoPlace = useCallback(() => {
    if (isReady) return
    const result = autoPlaceShips()
    setBoard(result.board)
    setPlacedShips(result.ships)
    setSelectedShip(null)
    playSound('splash')
  }, [isReady, playSound])

  const handleReset = useCallback(() => {
    if (isReady) return
    setBoard(createEmptyBoard())
    setPlacedShips([])
    setSelectedShip(SHIPS[0])
  }, [isReady])

  const handleReady = useCallback(async () => {
    if (placedShips.length !== SHIPS.length) return
    setIsReady(true)

    try {
      await fetch('/api/game', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'place-ships',
          gameCode,
          playerId,
          board,
          ships: placedShips,
        }),
      })
      mutate()
    } catch {
      setIsReady(false)
    }
  }, [placedShips, gameCode, playerId, board, mutate])

  const handleAttack = useCallback(async (row: number, col: number) => {
    if (!isMyTurn || gameState?.phase !== 'battle') return

    try {
      const res = await fetch('/api/game', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'attack',
          gameCode,
          playerId,
          row,
          col,
        }),
      })
      const data = await res.json()
      if (data.error) return

      setAttackResult({ row, col, result: data.result })
      setTimeout(() => setAttackResult(null), 1500)

      if (data.result === 'hit') playSound('hit')
      else if (data.result === 'sunk') playSound('sunk')
      else playSound('miss')

      mutate()
    } catch {
      // Error handling
    }
  }, [isMyTurn, gameState?.phase, gameCode, playerId, mutate, playSound])

  // Loading state
  if (!playerId) return null

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 grid-overlay">
        <div className="text-center flex flex-col items-center gap-4">
          <p className="text-destructive font-display text-sm">Erro ao carregar o jogo</p>
          <Button onClick={() => router.push('/')} variant="outline" className="border-border/60">
            Voltar ao Inicio
          </Button>
        </div>
      </div>
    )
  }

  if (!gameState) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 grid-overlay">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground text-sm font-display tracking-wider">Carregando...</p>
        </div>
      </div>
    )
  }

  // The board to show as "my board" - use local state during placing, server state during battle
  const myBoard = gameState.phase === 'placing' || gameState.phase === 'waiting' ? board : (myData?.board || createEmptyBoard())
  const opponentBoard = opponentData ? getOpponentView(opponentData.board) : createEmptyBoard()

  return (
    <div className="min-h-screen flex flex-col grid-overlay">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-border/40 bg-card/50 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <Button
            onClick={() => router.push('/')}
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex items-center gap-2">
            <span className="font-display text-xs tracking-wider text-muted-foreground">SALA:</span>
            <span className="font-mono text-sm font-bold text-primary tracking-widest">{gameCode}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => setSoundEnabled(!soundEnabled)}
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </Button>
          <Button
            onClick={() => router.push('/help')}
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
          >
            <HelpCircle className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Status */}
      <div className="px-4 py-3">
        <StatusBar
          phase={gameState.phase}
          isMyTurn={isMyTurn}
          myName={playerName}
          opponentName={opponentData?.name || 'Oponente'}
          winner={gameState.winner}
          myId={playerId}
        />
      </div>

      {/* Game content */}
      <div className="flex-1 flex flex-col items-center px-4 pb-4 gap-4 overflow-auto">
        {/* Waiting phase */}
        {gameState.phase === 'waiting' && (
          <div className="flex-1 flex flex-col items-center justify-center gap-4">
            <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-muted-foreground text-sm text-center">
              Aguardando outro jogador...
            </p>
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg border border-primary/20 bg-primary/5">
              <span className="text-xs text-muted-foreground">Compartilhe o codigo:</span>
              <span className="font-mono font-bold text-primary tracking-widest">{gameCode}</span>
            </div>
          </div>
        )}

        {/* Placing phase */}
        {gameState.phase === 'placing' && !isReady && (
          <div className="flex flex-col lg:flex-row items-start gap-6 w-full max-w-4xl mx-auto">
            <div className="flex-1 flex justify-center">
              <Board
                board={board}
                isOwn={true}
                onCellClick={handlePlaceShip}
                placingShip={selectedShip}
                placingOrientation={orientation}
                label="Seu Tabuleiro"
              />
            </div>
            <div className="w-full lg:w-64 shrink-0">
              <ShipSelector
                placedShips={placedShips}
                selectedShip={selectedShip}
                orientation={orientation}
                onSelectShip={setSelectedShip}
                onRotate={() => setOrientation((o) => (o === 'horizontal' ? 'vertical' : 'horizontal'))}
                onAutoPlace={handleAutoPlace}
                onReady={handleReady}
                onReset={handleReset}
              />
            </div>
          </div>
        )}

        {/* Placing phase - waiting for opponent */}
        {gameState.phase === 'placing' && isReady && (
          <div className="flex-1 flex flex-col items-center justify-center gap-4">
            <Board
              board={board}
              isOwn={true}
              disabled={true}
              label="Seu Tabuleiro"
              compact
            />
            <div className="flex items-center gap-3 mt-4">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <p className="text-muted-foreground text-sm">
                Aguardando oponente posicionar navios...
              </p>
            </div>
          </div>
        )}

        {/* Battle phase */}
        {(gameState.phase === 'battle' || gameState.phase === 'finished') && (
          <div className="flex flex-col gap-4 w-full max-w-5xl mx-auto">
            <ScorePanel
              myBoard={myBoard}
              opponentBoard={opponentBoard}
              myName={playerName}
              opponentName={opponentData?.name || 'Oponente'}
            />

            <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center gap-6">
              {/* Opponent board - attack here */}
              <div className="relative">
                <Board
                  board={opponentBoard}
                  isOwn={false}
                  onCellClick={gameState.phase === 'battle' && isMyTurn ? handleAttack : undefined}
                  disabled={gameState.phase !== 'battle' || !isMyTurn}
                  label={`Tabuleiro de ${opponentData?.name || 'Oponente'}`}
                />
                {attackResult && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                    <div className={cn(
                      'px-4 py-2 rounded-lg font-display text-sm font-bold tracking-wider animate-bounce',
                      attackResult.result === 'hit' && 'bg-destructive text-destructive-foreground',
                      attackResult.result === 'miss' && 'bg-muted text-muted-foreground',
                      attackResult.result === 'sunk' && 'bg-accent text-accent-foreground',
                    )}>
                      {attackResult.result === 'hit' && 'ACERTOU!'}
                      {attackResult.result === 'miss' && 'AGUA!'}
                      {attackResult.result === 'sunk' && 'AFUNDOU!'}
                    </div>
                  </div>
                )}
              </div>

              {/* My board */}
              <Board
                board={myBoard}
                isOwn={true}
                disabled={true}
                label="Seu Tabuleiro"
                compact
              />
            </div>

            {/* Game over */}
            {gameState.phase === 'finished' && (
              <div className="flex flex-col items-center gap-4 py-6">
                <div className={cn(
                  'px-8 py-4 rounded-xl border',
                  gameState.winner === playerId
                    ? 'border-accent/50 bg-accent/10'
                    : 'border-destructive/50 bg-destructive/10'
                )}>
                  <p className={cn(
                    'font-display text-xl font-bold tracking-wider',
                    gameState.winner === playerId ? 'text-accent' : 'text-destructive'
                  )}>
                    {gameState.winner === playerId ? 'VITORIA!' : 'DERROTA!'}
                  </p>
                </div>
                <Button
                  onClick={() => router.push('/')}
                  className="h-12 px-8 font-display text-sm tracking-wider uppercase bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  Jogar Novamente
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
