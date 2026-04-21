import {
  type PlayerBoard,
  type ShipPlacement,
  type ShipType,
  type Orientation,
  type CellState,
  BOARD_SIZE,
  SHIPS,
  createEmptyBoard,
} from './types'

export function canPlaceShip(
  board: PlayerBoard,
  row: number,
  col: number,
  ship: ShipType,
  orientation: Orientation
): boolean {
  for (let i = 0; i < ship.size; i++) {
    const r = orientation === 'vertical' ? row + i : row
    const c = orientation === 'horizontal' ? col + i : col

    if (r >= BOARD_SIZE || c >= BOARD_SIZE) return false
    if (board[r][c] !== 'empty') return false
  }
  return true
}

export function placeShip(
  board: PlayerBoard,
  row: number,
  col: number,
  ship: ShipType,
  orientation: Orientation
): PlayerBoard {
  const newBoard = board.map((r) => [...r])
  for (let i = 0; i < ship.size; i++) {
    const r = orientation === 'vertical' ? row + i : row
    const c = orientation === 'horizontal' ? col + i : col
    newBoard[r][c] = 'ship'
  }
  return newBoard
}

export function removeShip(
  board: PlayerBoard,
  placement: ShipPlacement,
  ship: ShipType
): PlayerBoard {
  const newBoard = board.map((r) => [...r])
  for (let i = 0; i < ship.size; i++) {
    const r = placement.orientation === 'vertical' ? placement.row + i : placement.row
    const c = placement.orientation === 'horizontal' ? placement.col + i : placement.col
    newBoard[r][c] = 'empty'
  }
  return newBoard
}

export function processAttack(
  board: PlayerBoard,
  row: number,
  col: number,
  ships: ShipPlacement[]
): { newBoard: PlayerBoard; result: 'hit' | 'miss' | 'sunk' } {
  const newBoard = board.map((r) => [...r])
  const cell = newBoard[row][col]

  if (cell === 'ship') {
    newBoard[row][col] = 'hit'

    const hitShip = findShipAtPosition(ships, row, col)
    if (hitShip && isShipSunk(newBoard, hitShip.placement, hitShip.ship)) {
      markShipAsSunk(newBoard, hitShip.placement, hitShip.ship)
      return { newBoard, result: 'sunk' }
    }

    return { newBoard, result: 'hit' }
  }

  newBoard[row][col] = 'miss'
  return { newBoard, result: 'miss' }
}

function findShipAtPosition(
  ships: ShipPlacement[],
  row: number,
  col: number
): { placement: ShipPlacement; ship: ShipType } | null {
  for (const placement of ships) {
    const ship = SHIPS.find((s) => s.id === placement.shipId)
    if (!ship) continue

    for (let i = 0; i < ship.size; i++) {
      const r = placement.orientation === 'vertical' ? placement.row + i : placement.row
      const c = placement.orientation === 'horizontal' ? placement.col + i : placement.col
      if (r === row && c === col) return { placement, ship }
    }
  }
  return null
}

function isShipSunk(board: PlayerBoard, placement: ShipPlacement, ship: ShipType): boolean {
  for (let i = 0; i < ship.size; i++) {
    const r = placement.orientation === 'vertical' ? placement.row + i : placement.row
    const c = placement.orientation === 'horizontal' ? placement.col + i : placement.col
    if (board[r][c] !== 'hit') return false
  }
  return true
}

function markShipAsSunk(board: PlayerBoard, placement: ShipPlacement, ship: ShipType): void {
  for (let i = 0; i < ship.size; i++) {
    const r = placement.orientation === 'vertical' ? placement.row + i : placement.row
    const c = placement.orientation === 'horizontal' ? placement.col + i : placement.col
    board[r][c] = 'sunk'
  }
}

export function checkWin(board: PlayerBoard): boolean {
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board[r][c] === 'ship') return false
    }
  }
  return true
}

export function autoPlaceShips(): { board: PlayerBoard; ships: ShipPlacement[] } {
  let board = createEmptyBoard()
  const placements: ShipPlacement[] = []

  for (const ship of SHIPS) {
    let placed = false
    let attempts = 0

    while (!placed && attempts < 100) {
      const orientation: Orientation = Math.random() > 0.5 ? 'horizontal' : 'vertical'
      const maxRow = orientation === 'vertical' ? BOARD_SIZE - ship.size : BOARD_SIZE - 1
      const maxCol = orientation === 'horizontal' ? BOARD_SIZE - ship.size : BOARD_SIZE - 1
      const row = Math.floor(Math.random() * (maxRow + 1))
      const col = Math.floor(Math.random() * (maxCol + 1))

      if (canPlaceShip(board, row, col, ship, orientation)) {
        board = placeShip(board, row, col, ship, orientation)
        placements.push({ shipId: ship.id, row, col, orientation })
        placed = true
      }
      attempts++
    }
  }

  return { board, ships: placements }
}

export function getOpponentView(board: PlayerBoard): CellState[][] {
  return board.map((row) =>
    row.map((cell) => {
      if (cell === 'ship') return 'empty'
      return cell
    })
  )
}
