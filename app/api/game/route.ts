import { NextRequest, NextResponse } from 'next/server'
import { redis } from '@/lib/redis'
import type { GameState } from '@/lib/game/types'
import { createEmptyBoard, generateGameCode } from '@/lib/game/types'

export async function POST(request: NextRequest) {
  try {
    const { action, ...data } = await request.json()

    switch (action) {
      case 'create': {
        const { playerName, playerId } = data
        const gameCode = generateGameCode()
        const gameState: GameState = {
          id: gameCode,
          phase: 'waiting',
          player1: {
            id: playerId,
            name: playerName,
            board: createEmptyBoard(),
            ships: [],
            ready: false,
          },
          player2: null,
          currentTurn: null,
          winner: null,
          createdAt: Date.now(),
          lastUpdated: Date.now(),
        }

        await redis.set(`game:${gameCode}`, JSON.stringify(gameState), { ex: 7200 })
        return NextResponse.json({ gameCode, gameState })
      }

      case 'join': {
        const { gameCode, playerName, playerId } = data
        const raw = await redis.get(`game:${gameCode}`)
        if (!raw) {
          return NextResponse.json({ error: 'Sala nao encontrada' }, { status: 404 })
        }

        const gameState: GameState = typeof raw === 'string' ? JSON.parse(raw) : raw as GameState

        if (gameState.player1?.id === playerId) {
          return NextResponse.json({ gameState })
        }

        if (gameState.player2 && gameState.player2.id !== playerId) {
          return NextResponse.json({ error: 'Sala cheia' }, { status: 400 })
        }

        if (!gameState.player2) {
          gameState.player2 = {
            id: playerId,
            name: playerName,
            board: createEmptyBoard(),
            ships: [],
            ready: false,
          }
          gameState.phase = 'placing'
          gameState.lastUpdated = Date.now()
          await redis.set(`game:${gameCode}`, JSON.stringify(gameState), { ex: 7200 })
        }

        return NextResponse.json({ gameState })
      }

      case 'place-ships': {
        const { gameCode, playerId, board, ships } = data
        const raw = await redis.get(`game:${gameCode}`)
        if (!raw) return NextResponse.json({ error: 'Jogo nao encontrado' }, { status: 404 })

        const gameState: GameState = typeof raw === 'string' ? JSON.parse(raw) : raw as GameState
        const player =
          gameState.player1?.id === playerId
            ? gameState.player1
            : gameState.player2?.id === playerId
              ? gameState.player2
              : null

        if (!player) return NextResponse.json({ error: 'Jogador nao encontrado' }, { status: 400 })

        player.board = board
        player.ships = ships
        player.ready = true

        if (gameState.player1?.ready && gameState.player2?.ready) {
          gameState.phase = 'battle'
          gameState.currentTurn = gameState.player1.id
        }

        gameState.lastUpdated = Date.now()
        await redis.set(`game:${gameCode}`, JSON.stringify(gameState), { ex: 7200 })
        return NextResponse.json({ gameState })
      }

      case 'attack': {
        const { gameCode, playerId, row, col } = data
        const raw = await redis.get(`game:${gameCode}`)
        if (!raw) return NextResponse.json({ error: 'Jogo nao encontrado' }, { status: 404 })

        const gameState: GameState = typeof raw === 'string' ? JSON.parse(raw) : raw as GameState

        if (gameState.phase !== 'battle') {
          return NextResponse.json({ error: 'Nao esta em fase de batalha' }, { status: 400 })
        }

        if (gameState.currentTurn !== playerId) {
          return NextResponse.json({ error: 'Nao e seu turno' }, { status: 400 })
        }

        const opponent =
          gameState.player1?.id === playerId ? gameState.player2 : gameState.player1

        if (!opponent) return NextResponse.json({ error: 'Oponente nao encontrado' }, { status: 400 })

        const cell = opponent.board[row][col]
        if (cell === 'hit' || cell === 'miss' || cell === 'sunk') {
          return NextResponse.json({ error: 'Celula ja atacada' }, { status: 400 })
        }

        let result: 'hit' | 'miss' | 'sunk' = 'miss'

        if (cell === 'ship') {
          opponent.board[row][col] = 'hit'
          result = 'hit'

          const hitShip = findShipAt(opponent.ships, row, col)
          if (hitShip && isShipFullySunk(opponent.board, hitShip)) {
            markSunk(opponent.board, hitShip)
            result = 'sunk'
          }

          const allSunk = !opponent.board.some((r) => r.some((c) => c === 'ship'))
          if (allSunk) {
            gameState.phase = 'finished'
            gameState.winner = playerId
          }
        } else {
          opponent.board[row][col] = 'miss'
        }

        if (gameState.phase === 'battle') {
          gameState.currentTurn =
            gameState.player1?.id === playerId
              ? gameState.player2!.id
              : gameState.player1!.id
        }

        gameState.lastUpdated = Date.now()
        await redis.set(`game:${gameCode}`, JSON.stringify(gameState), { ex: 7200 })
        return NextResponse.json({ gameState, result })
      }

      default:
        return NextResponse.json({ error: 'Acao invalida' }, { status: 400 })
    }
  } catch (error) {
    console.error('Game API error:', error)
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const gameCode = searchParams.get('code')

  if (!gameCode) {
    return NextResponse.json({ error: 'Codigo necessario' }, { status: 400 })
  }

  const raw = await redis.get(`game:${gameCode}`)
  if (!raw) {
    return NextResponse.json({ error: 'Jogo nao encontrado' }, { status: 404 })
  }

  const gameState: GameState = typeof raw === 'string' ? JSON.parse(raw) : raw as GameState
  return NextResponse.json({ gameState })
}

function findShipAt(
  ships: { shipId: string; row: number; col: number; orientation: string }[],
  row: number,
  col: number
) {
  const SHIP_SIZES: Record<string, number> = {
    carrier: 5, battleship: 4, cruiser: 3, submarine: 3, destroyer: 2,
  }

  for (const ship of ships) {
    const size = SHIP_SIZES[ship.shipId] || 2
    for (let i = 0; i < size; i++) {
      const r = ship.orientation === 'vertical' ? ship.row + i : ship.row
      const c = ship.orientation === 'horizontal' ? ship.col + i : ship.col
      if (r === row && c === col) return { ...ship, size }
    }
  }
  return null
}

function isShipFullySunk(
  board: string[][],
  ship: { row: number; col: number; orientation: string; size: number }
) {
  for (let i = 0; i < ship.size; i++) {
    const r = ship.orientation === 'vertical' ? ship.row + i : ship.row
    const c = ship.orientation === 'horizontal' ? ship.col + i : ship.col
    if (board[r][c] !== 'hit') return false
  }
  return true
}

function markSunk(
  board: string[][],
  ship: { row: number; col: number; orientation: string; size: number }
) {
  for (let i = 0; i < ship.size; i++) {
    const r = ship.orientation === 'vertical' ? ship.row + i : ship.row
    const c = ship.orientation === 'horizontal' ? ship.col + i : ship.col
    board[r][c] = 'sunk'
  }
}
