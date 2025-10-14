import Blits from '@lightningjs/blits'
import Board from './components/Board.js'

/**
 * App-level helpers and constants for theme
 */
const theme = {
  primary: 0x2563EBff,
  secondary: 0xF59E0Bff,
  success: 0xF59E0Bff,
  error: 0xEF4444ff,
  background: 0xf9fafbff,
  surface: 0xffffffff,
  text: 0x111827ff,
  subtleShadow: 0x00000000, // Shadows aren't literal; use alpha overlays where needed
}

const BOARD_SIZE = 3

// Utility functions
function calculateWinner(cells) {
  const lines = [
    [0,1,2],[3,4,5],[6,7,8], // rows
    [0,3,6],[1,4,7],[2,5,8], // cols
    [0,4,8],[2,4,6]          // diagonals
  ]
  for (const [a,b,c] of lines) {
    if (cells[a] && cells[a] === cells[b] && cells[a] === cells[c]) {
      return { winner: cells[a], line: [a,b,c] }
    }
  }
  return null
}
function isDraw(cells) {
  return cells.every(v => v) && !calculateWinner(cells)
}
function getAvailableMoves(cells) {
  const moves = []
  for (let i = 0; i < cells.length; i++) {
    if (!cells[i]) moves.push(i)
  }
  return moves
}

// Simple AI:
// 1) Win if possible
// 2) Block if opponent can win
// 3) Take center, else a corner, else a side
function getBestMove(cells, aiMark, humanMark) {
  const avail = getAvailableMoves(cells)
  // Try to win
  for (const mv of avail) {
    const next = cells.slice()
    next[mv] = aiMark
    if (calculateWinner(next)?.winner === aiMark) return mv
  }
  // Try to block
  for (const mv of avail) {
    const next = cells.slice()
    next[mv] = humanMark
    if (calculateWinner(next)?.winner === humanMark) return mv
  }
  // Center
  if (avail.includes(4)) return 4
  // Corners
  const corners = [0,2,6,8].filter(c => avail.includes(c))
  if (corners.length) return corners[0]
  // Sides
  return avail[0] ?? null
}

export default Blits.Application({
  components: { Board },
  template: `
    <Element :color="$bg" w="$w" h="$h">
      <!-- Title -->
      <Text
        x="$centerX" y="100" mount="0.5"
        :content="$title"
        fontSize="64" textColor="$textColor"
      />

      <!-- Status / Result -->
      <Text
        x="$centerX" y="180" mount="0.5"
        :content="$statusText"
        fontSize="32" textColor="$textColor"
      />

      <!-- Board wrapper with subtle surface card -->
      <Element
        :x="$centerX - $boardSize/2"
        :y="$centerY - $boardSize/2"
        :w="$boardSize" :h="$boardSize"
        :color="$surface"
        radius="16"
        alpha="1"
      >
        <Board
          ref="board"
          :size="$boardSize"
          :cells="$cells"
          :current="$current"
          :winnerInfo="$winnerInfo"
          @cellSelect="$onCellSelect"
        />
      </Element>

      <!-- Controls panel -->
      <Element
        :x="$centerX - 500"
        :y="$centerY + $boardSize/2 + 40"
        w="1000" h="200"
        :color="$surface"
        radius="16"
      >
        <!-- Mode Toggle -->
        <Element x="40" y="40" w="450" h="60" :color="$chipBg" radius="12">
          <Element
            :x="$mode === 'PVP' ? 6 : 226"
            y="6" w="218" h="48"
            :color="$primary"
            radius="10"
          />
          <Text x="115" y="30" mount="0.5" content="Player vs Player" fontSize="24" :textColor="$mode === 'PVP' ? 0xffffffff : $textColor" />
          <Text x="335" y="30" mount="0.5" content="Player vs Computer" fontSize="24" :textColor="$mode === 'CPU' ? 0xffffffff : $textColor" />
        </Element>

        <!-- New Game Button -->
        <Element
          x="520" y="40" w="200" h="60"
          :color="$primary"
          radius="12"
        >
          <Text x="100" y="30" mount="0.5" content="New Game" fontSize="26" textColor="0xffffffff" />
        </Element>

        <!-- Scoreboard -->
        <Element x="740" y="40" w="220" h="120" :color="$chipBg" radius="12">
          <Text x="16" y="20" content="Score" fontSize="22" :textColor="$textColor" />
          <Text x="16" y="60" :content="'X: ' + $score.x" fontSize="22" :textColor="$textColor" />
          <Text x="110" y="60" :content="'O: ' + $score.o" fontSize="22" :textColor="$textColor" />
          <Text x="16" y="92" :content="'Draw: ' + $score.draw" fontSize="20" :textColor="$textColor" />
        </Element>
      </Element>
    </Element>
  `,
  state() {
    return {
      title: 'Tic Tac Toe',
      mode: 'PVP', // 'PVP' | 'CPU'
      cells: Array(9).fill(null),
      current: 'X',
      winnerInfo: null,
      score: { x: 0, o: 0, draw: 0 },
      // visuals
      bg: theme.background,
      surface: theme.surface,
      textColor: theme.text,
      primary: theme.primary,
      chipBg: 0xE5E7EBff, // gray-200
    }
  },
  computed: {
    boardSize() {
      // Responsive square board: 70% of the smaller window dimension, capped
      const minDim = Math.min(this.w, this.h)
      return Math.max(420, Math.min(720, Math.floor(minDim * 0.55)))
    },
    centerX() { return this.w / 2 },
    centerY() { return this.h / 2 },
    statusText() {
      if (this.winnerInfo?.winner) {
        return `${this.winnerInfo.winner} wins! Press New Game to play again.`
      }
      if (isDraw(this.cells)) {
        return 'Draw! Press New Game to play again.'
      }
      return `Turn: ${this.current}${this.mode === 'CPU' && this.current === 'O' ? ' (Computer)' : ''}`
    }
  },
  methods: {
    // PUBLIC_INTERFACE
    onCellSelect(index) {
      /** Handle human input on a cell index. Prevent overwriting and handle AI turn. */
      if (this.winnerInfo || this.cells[index]) return
      if (this.mode === 'CPU' && this.current === 'O') return // ignore if AI turn

      this.placeMark(index)

      if (!this.winnerInfo && this.mode === 'CPU' && !isDraw(this.cells)) {
        // AI move after brief delay to show responsiveness
        this.setTimeout(() => {
          const move = getBestMove(this.cells, 'O', 'X')
          if (move !== null) this.placeMark(move)
        }, 120)
      }
    },
    placeMark(index) {
      const next = this.cells.slice()
      if (next[index]) return
      next[index] = this.current
      this.cells = next
      // Check win/draw
      const win = calculateWinner(this.cells)
      if (win) {
        this.winnerInfo = win
        // update score
        if (win.winner === 'X') this.score = { ...this.score, x: this.score.x + 1 }
        else this.score = { ...this.score, o: this.score.o + 1 }
        return
      }
      if (isDraw(this.cells)) {
        this.score = { ...this.score, draw: this.score.draw + 1 }
        return
      }
      // toggle turn
      this.current = this.current === 'X' ? 'O' : 'X'
    },
    // PUBLIC_INTERFACE
    newGame() {
      /** Reset the board and optionally keep the current mode. Alternate starting player for variety. */
      const nextStarter = this.current === 'X' ? 'O' : 'X'
      this.cells = Array(9).fill(null)
      this.winnerInfo = null
      this.current = nextStarter
      // If CPU mode and AI should start
      if (this.mode === 'CPU' && this.current === 'O') {
        const move = getBestMove(this.cells, 'O', 'X')
        if (move !== null) this.placeMark(move)
      }
    },
    // PUBLIC_INTERFACE
    toggleMode() {
      /** Switch between PvP and CPU modes and reset the game. */
      this.mode = this.mode === 'PVP' ? 'CPU' : 'PVP'
      this.cells = Array(9).fill(null)
      this.winnerInfo = null
      this.current = 'X'
    }
  },
  input: {
    // Keyboard support
    left(e) { this.refs.board?.moveFocus(-1, 0) },
    right(e) { this.refs.board?.moveFocus(1, 0) },
    up(e) { this.refs.board?.moveFocus(0, -1) },
    down(e) { this.refs.board?.moveFocus(0, 1) },
    enter(e) {
      // Determine which control has focus. For simplicity, map Enter to select focused board cell.
      this.refs.board?.activateFocus()
    },
    back(e) {
      // Back could trigger a new game confirm, here just reset game quick
      this.newGame()
    }
  },
  onInit() {
    // Click-like interactions for controls using focus routing
    // Implement simple hit areas via coordinate-based focus map:
    this.on('txMouse', (e) => {
      // Map mouse clicks to interactive zones: Mode Toggle, New Game, Board Cells
      if (e.type !== 'mousedown') return
      const { x, y } = e
      // Mode toggle zone
      const modeX = this.centerX - 500 + 40
      const modeY = this.centerY + this.boardSize/2 + 40 + 0
      if (x >= modeX && x <= modeX + 450 && y >= modeY && y <= modeY + 60) {
        // Left half = PVP, right half = CPU
        this.mode = (x - modeX) < 225 ? 'PVP' : 'CPU'
        this.newGame()
        return
      }
      // New Game button
      const ngX = this.centerX - 500 + 520
      const ngY = this.centerY + this.boardSize/2 + 40
      if (x >= ngX && x <= ngX + 200 && y >= ngY && y <= ngY + 60) {
        this.newGame()
        return
      }
    })
  }
})
