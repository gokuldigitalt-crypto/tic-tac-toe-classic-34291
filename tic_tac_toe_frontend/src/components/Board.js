import Blits from '@lightningjs/blits'
import Cell from './Cell.js'

export default Blits.Component('Board', {
  components: { Cell },
  props: ['size', 'cells', 'current', 'winnerInfo'],
  template: `
    <Element :w="$size" :h="$size" :color="$bg" radius="16">
      <Element
        :for="(c, i) in $cells"
        :key="$index"
        :x="$cellX($index)" :y="$cellY($index)"
        :w="$cellSize" :h="$cellSize"
      >
        <Cell
          :index="$index"
          :mark="$cells[$index]"
          :highlight="$isHighlighted($index)"
          :focused="$focusIndex === $index"
          @select="$emitSelect"
        />
      </Element>
    </Element>
  `,
  state() {
    return {
      focusIndex: 0,
      bg: 0xFFFFFFFF
    }
  },
  computed: {
    cellSize() {
      const gap = this.gap
      return Math.floor((this.size - gap * 2) / 3)
    },
    gap() { return Math.max(8, Math.floor(this.size * 0.02)) }
  },
  methods: {
    cellX(i) {
      const col = i % 3
      return col * (this.cellSize + this.gap)
    },
    cellY(i) {
      const row = Math.floor(i / 3)
      return row * (this.cellSize + this.gap)
    },
    isHighlighted(i) {
      return !!(this.winnerInfo && this.winnerInfo.line.includes(i))
    },
    // PUBLIC_INTERFACE
    moveFocus(dx, dy) {
      /** Move focus within 3x3 grid using arrow keys. */
      const row = Math.floor(this.focusIndex / 3)
      const col = this.focusIndex % 3
      let nRow = Math.min(2, Math.max(0, row + dy))
      let nCol = Math.min(2, Math.max(0, col + dx))
      this.focusIndex = nRow * 3 + nCol
    },
    // PUBLIC_INTERFACE
    activateFocus() {
      /** Emit select for the currently focused cell. */
      this.$emit('cellSelect', this.focusIndex)
    },
    // PUBLIC_INTERFACE
    emitSelect(index) {
      /** Emit selection from a mouse click on a cell. */
      this.$emit('cellSelect', index)
    }
  }
})
