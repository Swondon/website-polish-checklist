/**
 * Sky switch: a light/dark mode switch where the moon eclipses the sun.
 *
 * One plain-DOM piece with no dependencies, shared by swondon.com (the
 * checklist's dark mode item) and the Otium dashboard (src/dashboard/sky.ts
 * there), so the two stay the same. Modelled on Apoorv Darshan's Eclipse toggle
 * (github.com/apoorvdarshan/eclipse-toggle, MIT), redrawn in SVG and CSS, no WebGL.
 *
 * A clear glass knob slides along a track that shows a faint sun at one end and
 * a faint moon at the other. Inside the knob, everything is drawn from one
 * number t (0 = sun, 1 = moon):
 *   - the sun's rays fold away and the sun warms from ink to gold;
 *   - the moon's disc slides over it; a diamond-ring flash (a bright bead with a
 *     short streak) fires as the last of the sun goes;
 *   - the knob darkens and a thin glowing corona ring is held for about half a
 *     second (the switch slows right down here, on purpose: that's the eclipse);
 *   - the disc moves on, the ring opens into the crescent moon and cools to ink.
 * Going back plays the same path in reverse. The theme changes at the edge of
 * totality (as the sun goes, or as it comes back), with no page fade.
 *
 * Motion is a pace field rather than a fixed curve: the knob leaves at once,
 * glides, holds its breath at totality, then lands on a spring. Reversing or
 * dragging mid-way stays smooth. Click, Space/Enter or the arrow keys play it;
 * drag the knob to scrub it and it settles to the nearer end.
 *
 * Colours come from the page. Set these on the switch or any parent
 * (defaults in brackets):
 *   --sky-track  track fill               [rgb(0 0 0 / .06)]
 *   --sky-line   track hairline           [rgb(0 0 0 / .08)]
 *   --sky-ink    sun / moon / slot icons  [currentColor]
 *   --sky-knob   glass tint               [rgb(255 255 255 / .3)]
 *   --sky-sheen  glass highlight          [rgb(255 255 255 / .55)]
 *   --sky-glow   the eclipse's gold       [#f2c66d]
 *   --sky-night  the knob at totality     [#0d0d10]
 */

export interface SkySwitch {
  el: HTMLButtonElement
  /** Move to light or dark from outside (e.g. another theme picker). Doesn't call onChange. */
  set(dark: boolean, animate?: boolean): void
  destroy(): void
}

export interface SkySwitchOptions {
  dark: boolean
  /** Apply the theme straight away. Called at the edge of totality, or as a drag crosses it. */
  onChange(dark: boolean, el: HTMLButtonElement): void
  label?: string
  /** Extra class on the button. */
  className?: string
}

const W = 64, H = 32, P = 3 // track, padding
const KH = H - 2 * P, KW = 34 // the glass knob is a short pill
const TRAVEL = W - 2 * P - KW
const CX = KW / 2, CY = KH / 2
/** About how long a full switch takes, end to end. */
export const SKY_MS = 1300

const CSS = `
.sky{position:relative;display:inline-block;flex:none;width:${W}px;height:${H}px;padding:0;border:0;border-radius:${H / 2}px;cursor:pointer;
  background:var(--sky-track,rgb(0 0 0/.06));box-shadow:inset 0 0 0 1px var(--sky-line,rgb(0 0 0/.08)),inset 0 1px 2px rgb(0 0 0/.06);
  color:var(--sky-ink,currentColor);-webkit-tap-highlight-color:transparent;touch-action:pan-y;user-select:none;-webkit-user-select:none;vertical-align:middle}
.sky:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.sky-slots{position:absolute;inset:0;display:block;pointer-events:none}
.sky-knob{position:absolute;top:${P}px;left:${P}px;width:${KW}px;height:${KH}px;border-radius:${KH / 2}px;pointer-events:none;will-change:transform;
  background-color:var(--sky-knob,rgb(255 255 255/.3));
  background-image:linear-gradient(180deg,var(--sky-sheen,rgb(255 255 255/.55)),transparent 55%,rgb(255 255 255/.08));
  -webkit-backdrop-filter:blur(1.5px) saturate(1.4);backdrop-filter:blur(1.5px) saturate(1.4);
  box-shadow:inset 0 1px .5px rgb(255 255 255/.75),inset 0 -1px 1px rgb(0 0 0/.12),inset 0 0 0 .5px rgb(255 255 255/.35),
    0 1px 2px rgb(0 0 0/.14),0 4px 10px -3px rgb(0 0 0/.22);
  transition:scale .2s cubic-bezier(.34,1.56,.64,1)}
.sky-knob svg{display:block;overflow:visible}
.sky:active .sky-knob{scale:1.07 .93}
`

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a: number, b: number, u: number) => a + (b - a) * u
const smooth = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x) }

// The story in t (0 = sun ... 1 = moon); the path back is the same one reversed.
const GONE = 0.47 // the last of the sun goes: diamond ring, and the theme flips
const HOLD_TO = 0.6 // the ring opens into the crescent
/** Pace (t per second): a glide, a held breath at totality, then the glide again. */
function pace(t: number) {
  const hold = smooth((t - (GONE - 0.07)) / 0.06) * (1 - smooth((t - HOLD_TO) / 0.05))
  return lerp(2, 0.27, hold)
}

let uid = 0

export function skySwitch(opts: SkySwitchOptions): SkySwitch {
  if (!document.getElementById('sky-switch-css')) {
    const s = document.createElement('style')
    s.id = 'sky-switch-css'
    s.textContent = CSS
    document.head.appendChild(s)
  }
  const id = `sky${++uid}`
  const el = document.createElement('button')
  el.type = 'button'
  el.className = `sky${opts.className ? ` ${opts.className}` : ''}`
  el.setAttribute('role', 'switch')
  el.setAttribute('aria-label', opts.label ?? 'Dark mode')

  const rays = (cx: number, cy: number, r0: number, r1: number) => Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4
    return `<line x1="${cx + Math.cos(a) * r0}" y1="${cy + Math.sin(a) * r0}" x2="${cx + Math.cos(a) * r1}" y2="${cy + Math.sin(a) * r1}"/>`
  }).join('')
  // Faint slot icons on the track, at the knob's two resting centres.
  const sunX = P + KW / 2, moonX = W - P - KW / 2, my = H / 2
  el.innerHTML = `
  <svg class="sky-slots" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">
    <g data-slot-sun fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round"><circle cx="${sunX}" cy="${my}" r="2.6"/>${rays(sunX, my, 4.3, 5.8)}</g>
    <path data-slot-moon fill="currentColor" d="M${moonX + 1.6} ${my - 4.6}a4.6 4.6 0 1 0 3 7.4a3.7 3.7 0 1 1 -3 -7.4z"/>
  </svg>
  <span class="sky-knob" aria-hidden="true"><svg width="${KW}" height="${KH}" viewBox="0 0 ${KW} ${KH}">
    <defs>
      <mask id="${id}-m" maskUnits="userSpaceOnUse" x="-${KW}" y="-${KH}" width="${KW * 3}" height="${KH * 3}">
        <rect x="-${KW}" y="-${KH}" width="${KW * 3}" height="${KH * 3}" fill="#fff"/><circle data-occ fill="#000"/>
      </mask>
      <filter id="${id}-b" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="1.3"/></filter>
    </defs>
    <rect data-night width="${KW}" height="${KH}" rx="${KH / 2}" style="fill:var(--sky-night,#0d0d10)"/>
    <g data-rays fill="none" stroke-linecap="round" stroke-width="1.4" style="stroke:currentColor">${rays(CX, CY, 6, 7.9)}</g>
    <circle data-halo cx="${CX}" cy="${CY}" fill="none" stroke-width="2.4" filter="url(#${id}-b)" style="stroke:var(--sky-glow,#f2c66d)"/>
    <g mask="url(#${id}-m)">
      <circle data-ink cx="${CX}" cy="${CY}" style="fill:currentColor"/>
      <circle data-hot cx="${CX}" cy="${CY}" style="fill:var(--sky-glow,#f2c66d)"/>
    </g>
    <g data-flare>
      <circle data-fg r="3" filter="url(#${id}-b)" style="fill:var(--sky-glow,#f2c66d)"/>
      <line data-streak stroke="#fff" stroke-width=".5" stroke-linecap="round"/>
      <circle data-fc r="1.1" fill="#fff"/>
    </g>
  </svg></span>`

  const q = <T extends Element>(s: string) => el.querySelector(s) as T
  const knob = q<HTMLElement>('.sky-knob')
  const slotSun = q<SVGGElement>('[data-slot-sun]'), slotMoon = q<SVGPathElement>('[data-slot-moon]')
  const night = q<SVGRectElement>('[data-night]'), raysG = q<SVGGElement>('[data-rays]'), halo = q<SVGCircleElement>('[data-halo]')
  const occ = q<SVGCircleElement>('[data-occ]'), ink = q<SVGCircleElement>('[data-ink]'), hot = q<SVGCircleElement>('[data-hot]')
  const flare = q<SVGGElement>('[data-flare]'), fg = q<SVGCircleElement>('[data-fg]'), fc = q<SVGCircleElement>('[data-fc]')
  const streak = q<SVGLineElement>('[data-streak]')
  const set = (n: Element, a: Record<string, number | string>) => { for (const k in a) n.setAttribute(k, String(a[k])) }

  let t = opts.dark ? 1 : 0
  let v = 0
  let target = t
  let dark = opts.dark // the theme as last reported
  let quiet = false // moving because of set(): don't report
  let raf = 0, last = 0

  function paint() {
    const k = clamp(t)
    knob.style.transform = `translateX(${k * TRAVEL}px)`
    slotSun.setAttribute('opacity', String(0.32 * clamp(k * 3)))
    slotMoon.setAttribute('opacity', String(0.32 * clamp((1 - k) * 3)))

    // Rays fold away first.
    const ray = 1 - smooth((t - 0.06) / 0.3)
    set(raysG, { opacity: ray, transform: `translate(${CX} ${CY}) rotate(${(1 - ray) * 40}) scale(${lerp(0.55, 1, ray)}) translate(${-CX} ${-CY})` })

    // The sun is small; past totality the disc grows into the moon.
    const R = lerp(3.9, 6, smooth((t - HOLD_TO + 0.06) / 0.36))
    ink.setAttribute('r', String(R)); hot.setAttribute('r', String(R))

    // The moon's disc: in from the lower left, dead centre (leaving a hairline ring) through totality, then on to
    // the upper right, leaving a crescent.
    let dx: number, dy: number, r: number
    if (t <= GONE) {
      const a = smooth((t - 0.16) / (GONE - 0.16))
      dx = lerp(-2.4 * R, 0, a); dy = lerp(1.1, 0, a); r = R - lerp(0, 0.8, a)
    } else if (t <= HOLD_TO) {
      dx = 0; dy = 0; r = R - lerp(0.8, 0.6, (t - GONE) / (HOLD_TO - GONE))
    } else {
      const b = smooth((t - HOLD_TO) / (1 - HOLD_TO))
      dx = lerp(0, 0.55 * R, b); dy = lerp(0, -0.4 * R, b); r = lerp(R - 0.6, R + 0.2, b)
    }
    set(occ, { cx: CX + dx, cy: CY + dy, r })

    // Totality: the knob darkens, the sun is white-hot gold, a soft corona glows round the ring.
    const tot = smooth((t - (GONE - 0.06)) / 0.06) * (1 - smooth((t - HOLD_TO) / 0.08))
    night.setAttribute('opacity', String(tot * 0.85))
    set(halo, { r: R, opacity: tot * 0.9 })
    hot.setAttribute('opacity', String(smooth((t - 0.22) / 0.2) * (1 - smooth((t - HOLD_TO) / 0.3))))

    // Diamond ring: one bright bead where the last of the sun goes, with a short streak. Sharp on the ring side,
    // a longer afterglow on the sun side.
    const w = t < GONE ? 0.03 : 0.014
    const f = Math.exp(-(((t - GONE) / w) ** 2))
    const bx = CX + R * 0.93, by = CY - R * 0.3
    flare.setAttribute('opacity', String(f))
    set(fg, { cx: bx, cy: by }); set(fc, { cx: bx, cy: by, r: 0.7 + f * 0.6 })
    set(streak, { x1: bx - 5.5 * f, x2: bx + 5.5 * f, y1: by, y2: by, opacity: 0.65 })
  }

  // The theme flips at the edge of totality, whichever way it's going.
  function report() {
    const d = t > GONE
    if (d === dark) return
    dark = d
    if (!quiet) opts.onChange(dark, el)
  }

  const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  function step(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    const d = target - t, dir = Math.sign(d), dist = Math.abs(d)
    // Chase the pace for this part of the story; within reach, a spring lands it without overshoot.
    const want = dir * Math.min(pace(t), 11 * dist + 0.02)
    v += (want - v) * Math.min(1, 26 * dt)
    t += v * dt
    if (dist < 0.0015 || (target - t) * dir <= 0) { t = target; v = 0; raf = 0 }
    paint(); report()
    if (raf) raf = requestAnimationFrame(step)
  }
  function go(to: number) {
    target = to
    el.setAttribute('aria-checked', String(to === 1))
    if (reduced()) { cancelAnimationFrame(raf); raf = 0; t = to; v = 0; paint(); report(); return }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(step) }
  }
  function userGo(to: number) { quiet = false; go(to) }

  // Click plays it; drag scrubs it.
  let downX = 0, startT = 0, drag = false, pid = -1, swallow = false
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return
    downX = e.clientX; startT = t; drag = false; pid = e.pointerId
  }
  const onMove = (e: PointerEvent) => {
    if (e.pointerId !== pid) return
    const dx = e.clientX - downX
    if (!drag && Math.abs(dx) > 3) {
      drag = true; quiet = false; cancelAnimationFrame(raf); raf = 0; v = 0
      try { el.setPointerCapture(pid) } catch { /* gone */ }
    }
    if (!drag) return
    t = clamp(startT + dx / TRAVEL)
    paint(); report()
  }
  const onUp = (e: PointerEvent) => {
    if (e.pointerId !== pid) return
    pid = -1
    if (!drag) return
    drag = false; swallow = true
    userGo(t >= 0.5 ? 1 : 0)
  }
  const onClick = () => {
    if (swallow) { swallow = false; return }
    userGo(target === 1 ? 0 : 1)
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' && target !== 1) { e.preventDefault(); userGo(1) }
    if (e.key === 'ArrowLeft' && target !== 0) { e.preventDefault(); userGo(0) }
  }
  el.addEventListener('pointerdown', onDown)
  el.addEventListener('pointermove', onMove)
  el.addEventListener('pointerup', onUp)
  el.addEventListener('pointercancel', onUp)
  el.addEventListener('click', onClick)
  el.addEventListener('keydown', onKey)
  el.setAttribute('aria-checked', String(opts.dark))
  paint()

  return {
    el,
    set(next, animate = true) {
      const to = next ? 1 : 0
      if (to === target && (t === 0 || t === 1)) return
      quiet = true
      dark = next
      if (animate) go(to)
      else { cancelAnimationFrame(raf); raf = 0; target = t = to; v = 0; el.setAttribute('aria-checked', String(next)); paint() }
    },
    destroy() {
      cancelAnimationFrame(raf)
      el.remove()
    },
  }
}
