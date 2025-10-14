import Blits from '@lightningjs/blits'

const colors = {
  surface: 0xffffffff,
  border: 0xE5E7EBff, // gray-200
  focus: 0x2563EB88,  // primary with alpha
  highlight: 0xF59E0B55, // amber with alpha
  x: 0x111827ff,
  o: 0x2563EBff
}

export default Blits.Component('Cell', {
  props: ['index', 'mark', 'focused', 'highlight'],
  template: `
    <Element :w="$w" :h="$h" :color="$cellBg" radius="14">
      <Element :w="$w" h="4" :color="$highlight ? $highlightColor : $border" y="0" alpha="0" />
      <Text
        x="$w/2" y="$h/2" mount="0.5"
        :content="$mark ? $mark : ''"
        :textColor="$mark === 'X' ? $xColor : $oColor"
        :fontSize="$fontSize"
      />
      <!-- Focus ring -->
      <Element
        :w="$w" :h="$h"
        :color="$focused ? $focusColor : 0x00000000"
        radius="14"
      />
    </Element>
  `,
  state() {
    return {
      cellBg: colors.surface,
      border: colors.border,
      focusColor: colors.focus,
      highlightColor: colors.highlight,
      xColor: colors.x,
      oColor: colors.o
    }
  },
  computed: {
    fontSize() {
      return Math.floor(Math.min(this.w, this.h) * 0.5)
    }
  },
  onInit() {
    // Mouse interaction (no DOM events, Lightning's txMouse is provided by engine)
    this.on('txMouse', (e) => {
      if (e.type === 'mousedown') {
        this.$emit('select', this.index)
      }
    })
  }
})
