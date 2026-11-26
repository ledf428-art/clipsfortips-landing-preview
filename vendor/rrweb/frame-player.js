const root = document.getElementById('replay')
let player
let dimensions
let timer
let finished = false

function report(type, data = {}) {
  parent.postMessage({ source: 'clipreview-replay', type, ...data }, location.origin)
}

function fit() {
  const wrapper = root.firstElementChild
  if (!dimensions || !wrapper) return
  const scale = Math.min(innerWidth / dimensions.width, innerHeight / dimensions.height)
  wrapper.style.transform = 'scale(' + scale + ')'
  wrapper.style.translate = Math.max(0, (innerWidth - dimensions.width * scale) / 2) + 'px 0'
}

function stop() {
  window.clearInterval(timer)
  player?.destroy()
  player = undefined
}

addEventListener('resize', fit)
addEventListener('pagehide', stop)
addEventListener('message', event => {
  if (event.source !== parent || event.origin !== location.origin || event.data?.source !== 'clipreview-admin') return
  const { type, events, offset } = event.data
  try {
    if (type === 'init' && !player && Array.isArray(events)) {
      const meta = events.find(item => item.type === 4)?.data
      dimensions = { width: meta?.width || 1280, height: meta?.height || 720 }
      player = new window.rrwebReplay.Replayer(events, { root, showWarning: false, triggerFocus: false, UNSAFE_replayCanvas: false })
      player.on('resize', size => {
        dimensions = size
        fit()
        report('viewport', dimensions)
      })
      player.on('finish', () => {
        finished = true
        report('paused', { position: player.getMetaData().totalTime })
        report('finished')
      })
      player.pause(0)
      fit()
      report('viewport', dimensions)
      report('loaded', { duration: player.getMetaData().totalTime })
      timer = window.setInterval(() => {
        if (player && !finished) report('position', { position: player.getCurrentTime() })
      }, 400)
    } else if (type === 'play' && player && Number.isFinite(offset)) {
      finished = false
      player.play(Math.max(0, offset))
    } else if (type === 'pause' && player) {
      player.pause()
      report('paused', { position: player.getCurrentTime() })
    } else if (type === 'seek' && player && Number.isFinite(offset)) {
      finished = false
      player.pause(Math.max(0, offset))
    }
  } catch {
    stop()
    report('error')
  }
})
report('ready')
