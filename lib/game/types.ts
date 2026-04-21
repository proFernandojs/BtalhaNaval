export type CellState = 'empty' | 'ship' | 'hit' | 'miss' | 'sunk'

export type ShipType = {
  id: string
  name: string
  size: number
  icon: string
}

export const SHIPS: ShipType[] = [
  { id: 'carrier', name: 'Porta-Avioes', size: 5, icon: 'carrier' },
  { id: 'battleship', name: 'Encouracado', size: 4, icon: 'battleship' },
  { id: 'cruiser', name: 'Cruzador', size: 3, icon: 'cruiser' },
  { id: 'submarine', name: 'Submarino', size: 3, icon: 'submarine' },
  { id: 'destroyer', name: 'Destroyer', size: 2, icon: 'destroyer' },
]

export type Orientation = 'horizontal' | 'vertical'

export type ShipPlacement = {
  shipId: string
  row: number
  col: number
  orientation: Orientation
}

export type PlayerBoard = CellState[][]

export type GamePhase = 'waiting' | 'placing' | 'battle' | 'finished'

export type Player = {
  id: string
  name: string
  board: PlayerBoard
  ships: ShipPlacement[]
  ready: boolean
}

export type GameState = {
  id: string
  phase: GamePhase
  player1: Player | null
  player2: Player | null
  currentTurn: string | null
  winner: string | null
  createdAt: number
  lastUpdated: number
}

export const BOARD_SIZE = 10

export function createEmptyBoard(): PlayerBoard {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => 'empty' as CellState)
  )
}

export function generateGameCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

export function generatePlayerId(): string {
  return `player_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`
}
