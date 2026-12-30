const alphabet = 'HUMANPLUS'
const step = 1 / 120
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

// A triangular lattice follows the three strokes of the navigation mark.
// Distances from its left and right edges are integer numbers of glyphs.
function makeMark(width, height, pitch) {
  const letters = []
  const size = Math.min(width * .73, height * .62, 650)
  const rows = clamp(Math.round(Math.sqrt(width / pitch * 26)), 27, Math.min(50, Math.round(size / 5)))
  const gap = size / rows
  const stroke = Math.round(rows * .21)
  const inset = stroke + Math.max(1, Math.round(rows * .045))
  for (let row = 0; row <= rows; row++) {
    for (let col = 0; col <= row; col++) {
      const left = col < stroke
      const right = col >= inset && row - col < stroke && row <= rows - inset
      const base = col >= inset && row > rows - stroke
      if (!left && !right && !base) continue
      const u = (col - row / 2) / rows
      const v = row / rows
      const char = alphabet[letters.length % alphabet.length]
      const radius = pitch * (.44 + Math.random() * .095) * (char === 'M' ? 1.08 : 1)
      const r = Math.min(gap * .53, radius)
      // Release the entire mark on the same step. Vary the downward speed
      // so the rows break apart without flinging the sides outwards.
      letters.push({
        char, r, radius, startRadius: r, ink: .38 + Math.random() * .45,
        x: width / 2 + size * u, y: height * .45 + size * .856 * (v - .5),
        vx: size * (u * .32 + (Math.random() - .5) * .46),
        vy: height * (.28 + Math.random() * .84),
        angle: 0, spin: (Math.random() - .5) * 12,
        next: -1, lastKick: -Infinity, awake: true, supported: false,
      })
    }
  }
  return letters
}

// Each glyph rides on a small disk. The spatial index is only for finding
// neighbours; the disks are free to roll, turn and land anywhere.
export function createPile(width, height) {
  // Leave room above the pile for the contact link on short landscape screens.
  const pitch = clamp(Math.min(width / 87, height / 56), Math.min(9, height / 39), 17)
  const gravity = height * 3.2
  const cell = pitch * 1.3
  const stride = Math.ceil(width / cell) + 2
  const heads = new Int32Array(stride * (Math.ceil(height / cell) + 2))
  const offsets = [-stride-1, -stride, -stride+1, -1, 0, 1, stride-1, stride, stride+1]
  const letters = makeMark(width, height, pitch)
  const markCount = letters.length
  const splitAt = .2
  const lanes = clamp(Math.round(width / pitch / 12), 6, 12)
  const counts = new Uint16Array(lanes + 1)
  const lane = p => clamp(Math.floor(p.x * lanes / width), 0, lanes - 1)
  // Vary the spacing once per drop. Keep the ends light and leave room
  // for small clusters without letting adjacent lanes cross.
  const drift = new Float32Array(lanes + 1)
  drift[1] = .33
  drift[lanes - 1] = -.33
  for (let k = 2; k < lanes - 1; k++) drift[k] = (Math.random() - .5) * .7
  let elapsed = 0, remainder = 0, quiet = 0
  let opening = 0
  let disturbed = false
  let active = true

  // Split smaller letters off the falling mark once. They keep their
  // parent's momentum and participate in collisions and swipes.
  function addFragments() {
    if (letters.length > markCount) return
    for (let i = 1; i < markCount; i += 2) {
      const p = letters[i]
      const side = Math.random() < .5 ? -1 : 1
      letters.push({
        ...p, char: alphabet[letters.length % alphabet.length],
        r: 0, startRadius: 0, radius: p.radius * (.82 + Math.random() * .16),
        x: p.x + side * p.r, vx: p.vx + side * pitch * 12,
        spin: -p.spin, next: -1,
      })
    }
  }

  function sleep(p) {
    p.vx = p.vy = p.spin = 0
    p.awake = false
  }

  function collide(a,b) {
    if (!a.awake && !b.awake) return
    const dx = b.x - a.x, dy = b.y - a.y
    const span = a.r + b.r, d2 = dx*dx + dy*dy
    if (d2 >= span*span || d2 === 0) return
    const d = Math.sqrt(d2), nx = dx/d, ny = dy/d
    const dvx = a.vx - b.vx, dvy = a.vy - b.vy
    const closing = dvx*nx + dvy*ny
    if (!b.awake && ny > .32) a.supported = true
    if (!a.awake && ny < -.32) b.supported = true
    const share = a.awake && b.awake ? .5 : 1
    const separate = (span - d) * share * .92
    const rebound = opening < .6 && a.y > height * .76 ? .9 : .18
    const impact = Math.max(0,closing) * share * (closing > pitch * 5 ? 1 + rebound : 1)
    const friction = clamp((dvy*nx - dvx*ny) * share * .52, -impact*.48, impact*.48)
    const ix = impact*nx - friction*ny, iy = impact*ny + friction*nx
    if (a.awake) {
      a.x -= separate*nx
      a.y -= separate*ny
      a.vx -= ix
      a.vy -= iy
      a.spin = a.spin * .91 - friction * .15 / a.r
    }
    if (b.awake) {
      b.x += separate*nx
      b.y += separate*ny
      b.vx += ix
      b.vy += iy
      b.spin = b.spin * .91 - friction * .15 / b.r
    }
  }

  // Give crowded areas more room on landing. Interpolating cumulative
  // counts lets letters roll across lanes without snapping to a grid.
  function spread() {
    counts.fill(0)
    for (const p of letters) counts[lane(p) + 1]++
    for (let k = 1; k <= lanes; k++) counts[k] += counts[k - 1]
    for (const p of letters) {
      if (!p.awake || p.y <= height * .69) continue
      const k = lane(p)
      const fraction = p.x * lanes / width - k
      const rank = counts[k] + fraction * (counts[k + 1] - counts[k])
      const offset = drift[k] + fraction * (drift[k + 1] - drift[k])
      const shift = width * (rank / letters.length + offset / lanes) - p.x
      const contact = Math.min(1, (p.y / height - .69) * 5)
      p.vx += (shift * 74 - p.vx * 14) * contact * step
    }
  }

  function tick() {
    elapsed += step
    opening += step
    let maxSpeed = 0
    if (opening >= splitAt) addFragments()
    const t = Math.min(1, opening / .46)
    const growth = t * t * (3 - 2*t)
    const fragmentGrowth = clamp((opening - splitAt) / (.46 - splitAt), .05, 1)
    const falling = opening < .48
    // Give simultaneous contacts time to separate before locking the pile.
    // A swipe immediately returns the loose letters to normal gravity.
    const settling = !disturbed && opening < 1.55
    // A swipe restarts elapsed but not the initial drop. Only the letters
    // that were disturbed roll into nearby gaps after they land again.
    const spreading = elapsed > .21 && elapsed < .8
    const acceleration = gravity * (falling ? 2.1 : !disturbed && opening > .72 ? .03 : 1)
    const terminalSpeed = pitch * (falling ? 91 : 63)
    if (spreading) spread()
    for (const p of letters) {
      if (!p.awake) continue
      // As the mark opens, the small letters grow to their physical size.
      if (p.r < p.radius) {
        p.r = p.startRadius ? p.startRadius + (p.radius - p.startRadius) * growth : p.radius * fragmentGrowth
      }
      p.supported = false
      // Air resistance keeps falling glyphs from passing through the smaller type.
      const fallRatio = Math.max(0, p.vy) / terminalSpeed
      p.vy += acceleration * step * (1 - Math.min(1.45, fallRatio * fallRatio))
      p.x += p.vx * step
      p.y += p.vy * step
      p.angle += p.spin * step
      p.spin *= .993
    }
    // A few contact passes transfer weight down through the pile.
    for (let pass = 0; pass < 3; pass++) {
      heads.fill(-1)
      for (let i = 0; i < letters.length; i++) {
        const p = letters[i]
        if (p.y < -p.r) continue
        if (p.x < p.r || p.x > width - p.r) {
          p.x = clamp(p.x, p.r, width - p.r)
          p.vx *= -.27
        }
        if (p.y > height - p.r) {
          p.supported = true
          p.y = height - p.r
          const bounce = falling ? .73 + .24 * Math.random() : .17
          p.vy = p.vy > pitch * 5 ? -p.vy * bounce : Math.min(0,p.vy)
          p.vx *= spreading ? .98 : .59
          p.spin *= .64
        }
        const key = 1 + Math.floor(p.x / cell) + (1 + Math.floor(Math.max(0,p.y) / cell)) * stride
        for (const offset of offsets) {
          for (let j = heads[key + offset]; j >= 0; j = letters[j].next) collide(p, letters[j])
        }
        p.next = heads[key]
        heads[key] = i
      }
    }
    // Static friction locks each layer once the letters underneath have settled.
    for (const p of letters) {
      if (!p.awake) continue
      p.x = clamp(p.x, p.r, width - p.r)
      p.y = Math.min(height - p.r, p.y)
      const speed = Math.max(Math.abs(p.vx), Math.abs(p.vy), Math.abs(p.spin)*p.r)
      if (!settling && p.supported && speed < pitch * 2.9) sleep(p)
      else maxSpeed = Math.max(maxSpeed, speed)
    }
    quiet = maxSpeed < pitch * 2.5 ? quiet + step : 0
    if ((!settling && quiet > .12) || elapsed > 2.6) {
      active = false
      letters.forEach(sleep)
    }
  }

  function advance(seconds) {
    remainder += Math.min(seconds,.08)
    while (active && remainder >= step) {
      tick()
      remainder -= step
    }
    return active
  }

  function scatter(from, to, pressed) {
    if (opening < 1) return false
    const dx = to.x - from.x, dy = to.y - from.y
    const length = Math.hypot(dx,dy)
    const speed = clamp(length / Math.max(7,to.time - from.time) / 1.5, 0, 1)
    const radius = pitch * (pressed ? 3.8 : 2.15 + speed*.9)
    const launch = Math.sqrt(2 * gravity * height * .40) * (pressed ? 1 : .43 + speed*.57)
    let hit = false
    // Distance to the whole stroke catches fast swipes between pointer events.
    for (const p of letters) {
      const t = length ? clamp(((p.x-from.x)*dx + (p.y-from.y)*dy) / (length*length), 0, 1) : 0
      const x = p.x - (from.x + dx*t), y = p.y - (from.y + dy*t)
      // A stroke deep in the pile also lifts the loose type resting above it.
      // A narrow horizontal reach keeps the effect local, even for fast swipes.
      const d = Math.hypot(x, y < 0 ? y*.15 : y)
      if (d > radius || to.time - p.lastKick < 230) continue
      const force = launch * Math.sqrt(1 - d/radius) * (.53 + Math.random() * .69)
      p.vx = force * (.22*dx/(length || 1) + .48*x/radius + (Math.random()-.5)*.78)
      p.vy = -force
      p.spin = (Math.random() - .5) * 33
      p.lastKick = to.time
      p.awake = hit = true
    }
    if (!hit) return false
    disturbed = true
    // Unseat letters resting on top of the ones that have been swept away.
    for (const p of letters) {
      if (p.x > Math.min(from.x,to.x) - radius && p.x < Math.max(from.x,to.x) + radius) p.awake = true
    }
    if (!active) remainder = 0
    elapsed = quiet = 0
    active = true
    return true
  }

  function paint(ctx, scale) {
    ctx.resetTransform()
    ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height)
    ctx.font = '450 24px Inter, "Segoe UI", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#505050'
    const blend = Math.min(1, opening / .44)
    for (const p of letters) {
      const size = scale * p.r * 1.88 / 24
      const c = size * Math.cos(p.angle), s = size * Math.sin(p.angle)
      ctx.setTransform(c, s, -s, c, p.x*scale, p.y*scale)
      ctx.globalAlpha = 1 + (p.ink - 1) * blend
      ctx.fillText(p.char, 0, 8.6)
    }
  }

  // A focused link, resize or reduced-motion preference needs a still frame
  // immediately. Avoid running hundreds of simulation steps on the main thread.
  function settle() {
    addFragments()
    const columns = Math.max(1, Math.floor(width / pitch))
    const tops = new Float32Array(columns).fill(height)
    for (const p of letters) {
      const col = Math.floor(Math.random() * columns)
      const other = Math.floor(Math.random() * columns)
      const slot = tops[other] > tops[col] ? other : col
      p.r = p.radius
      p.x = (slot + .5 + (Math.random() - .5) * .25) * width / columns
      p.y = tops[slot] - p.r
      p.angle = Math.random() * 2 * Math.PI
      tops[slot] -= 2 * p.r
      sleep(p)
    }
    opening = 1.2
    active = false
  }

  return { advance, scatter, paint, settle }
}
