import Blits from '@lightningjs/blits'
import App from './App.js'

// PUBLIC_INTERFACE
function launch() {
  /** Launch the LightningJS (Blits) app with routes and input mappings. */
  Blits.Launch(App, 'app', {
    w: 1920,
    h: 1080,
    canvas2d: false,
    inspector: false,
    debug: false,
    keys: {
      left: 37,
      right: 39,
      up: 38,
      down: 40,
      enter: 13,
      back: 8,
    },
  })
}

launch()
