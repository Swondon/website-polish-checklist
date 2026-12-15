/**
 * Sky switch: a light/dark mode switch whose knob goes sun -> eclipse -> moon.
 *
 * One plain-DOM piece with no dependencies, shared by swondon.com (the
 * checklist's dark mode item) and the Otium dashboard (src/dashboard/sky.ts
 * there), so the two stay the same. It is deliberately plain: a track and a
 * knob in the page's own colours, with a one-colour drawing on the knob. Set
 * these on the switch or any parent to match a page (defaults in brackets):
 *   --sky-track  track fill         [rgb(0 0 0 / .07)]
 *   --sky-line   track hairline     [rgb(0 0 0 / .06)]
 *   --sky-knob   knob fill          [#fff]
 *   --sky-ink    sun / moon colour  [currentColor]
 * Most pages flip those with their theme, so the switch follows the page.
 *
 * Everything is drawn from one number t (0 = sun, 0.5 = total eclipse, 1 =
 * moon): the knob slides across in one smooth motion while a disc passes over
 * the sun (a thin corona ring at the midpoint) and leaves a crescent; rays fold
 * away and a few stars come out. Click (or Space/Enter) plays it; drag the knob to scrub
 * it and it settles to the nearer end. The theme changes as the knob starts
 * moving, and fadeTheme() crossfades the page over the same time, so the
 * switch and the page move together in one smooth motion.
 */

export interface SkySwitch {
  el: HTMLButtonElement
  /** Move to light or dark from outside (e.g. another theme picker). Doesn't call onChange. */
  set(dark: boolean, animate?: boolean): void
  destroy(): void
}

export interface SkySwitchOptions {
  dark: boolean
  /** Called when the theme should change: as the knob sets off (wrap the change in fadeTheme(apply, el)), or as a drag settles. */
  onChange(dark: boolean, el: HTMLButtonElement): void
  label?: string
  /** Extra class on the button. */
  className?: string
}

const W = 52, H = 28, P = 3, K = H - 2 * P // track, padding, knob
const TRAVEL = W - K - 2 * P
/** How long the switch takes end to end; fadeTheme() uses the same, so the page keeps pace with the knob. */
export const SKY_MS = 750

const CSS = `
.sky{position:relative;display:inline-block;flex:none;width:${W}px;height:${H}px;padding:0;border:0;border-radius:${H / 2}px;cursor:pointer;
  background:var(--sky-track,rgb(0 0 0/.07));box-shadow:inset 0 0 0 1px var(--sky-line,rgb(0 0 0/.06));color:var(--sky-ink,currentColor);
  -webkit-tap-highlight-color:transparent;touch-action:pan-y;user-select:none;-webkit-user-select:none;vertical-align:middle;
  transition:background-color ${SKY_MS}ms cubic-bezier(.65,0,.35,1),box-shadow ${SKY_MS}ms cubic-bezier(.65,0,.35,1)}
.sky:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.sky-stars{position:absolute;inset:0;display:block;pointer-events:none}
.sky-knob{position:absolute;top:${P}px;left:${P}px;width:${K}px;height:${K}px;border-radius:50%;pointer-events:none;will-change:transform;
  background:var(--sky-knob,#fff);box-shadow:0 1px 2px rgb(0 0 0/.12),0 0 0 .5px rgb(0 0 0/.06);
  transition:background-color ${SKY_MS}ms cubic-bezier(.65,0,.35,1),scale .16s cubic-bezier(.23,1,.32,1)}
.sky:active .sky-knob{scale:.92}
.sky-knob svg{display:block}
@media (prefers-reduced-motion:reduce){.sky,.sky-knob{transition:none}}
`

const lerp = (a: number, b: number, u: number) => a + (b - a) * u
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
/** One smooth ease-in-out, no pause in the middle. */
const ease = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2)


// The page change is one crossfade of two pictures of the page (the View Transitions API), which the browser runs off
// the main thread. Easing every element's colours instead was far too slow on big pages (4 frames a second on the
// Otium dashboard). The switch you pressed is lifted out of the pictures so it keeps moving live on top.
const FADE_CSS = `::view-transition-old(root),::view-transition-new(root){animation-duration:${SKY_MS}ms;animation-timing-function:cubic-bezier(.65,0,.35,1)}
::view-transition-old(sky-switch){display:none}::view-transition-new(sky-switch){animation:none}
::view-transition-group(sky-switch){animation:none}`
type VT = { finished: Promise<void> }
/**
 * Change the theme with the whole page crossfading at the switch's pace, instead of snapping. `apply` makes the
 * change (sets data-theme, a class, ...). `from` is the switch that was pressed, kept live above the fade.
 * Browsers without view transitions, and reduced motion, change straight away.
 */
export function fadeTheme(apply: () => void, from?: HTMLElement) {
  const start = (document as Document & { startViewTransition?: (cb: () => void) => VT }).startViewTransition
  if (!start || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)) { apply(); return }
  if (!document.getElementById('sky-fade-css')) {
    const s = document.createElement('style')
    s.id = 'sky-fade-css'
    s.textContent = FADE_CSS
    document.head.appendChild(s)
  }
  if (from) from.style.setProperty('view-transition-name', 'sky-switch')
  const vt = start.call(document, apply)
  void vt.finished.finally(() => { if (from) from.style.removeProperty('view-transition-name') })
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

  const C = K / 2
  const stars: [number, number, number][] = [[10, 9, 0.9], [16, 17, 0.7], [8, 19, 0.6], [21, 8, 0.6]]
  el.innerHTML = `
  <svg class="sky-stars" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><g data-stars fill="currentColor">${stars.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g></svg>
  <span class="sky-knob" aria-hidden="true"><svg width="${K}" height="${K}" viewBox="0 0 ${K} ${K}" fill="currentColor" stroke="currentColor">
    <defs>
      <mask id="${id}-m" maskUnits="userSpaceOnUse" x="-${K}" y="-${K}" width="${K * 3}" height="${K * 3}">
        <rect x="-${K}" y="-${K}" width="${K * 3}" height="${K * 3}" fill="#fff"/><circle data-occ fill="#000"/>
      </mask>
    </defs>
    <g data-rays fill="none" stroke-linecap="round" stroke-width="1.5">${Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4
      return `<line x1="${C + Math.cos(a) * 6.6}" y1="${C + Math.sin(a) * 6.6}" x2="${C + Math.cos(a) * 8.4}" y2="${C + Math.sin(a) * 8.4}"/>`
    }).join('')}</g>
    <circle data-corona cx="${C}" cy="${C}" fill="none" stroke-width="1"/>
    <circle data-body cx="${C}" cy="${C}" stroke="none" mask="url(#${id}-m)"/>
    <circle data-bead r="1" stroke="none"/>
  </svg></span>`

  const q = <T extends Element>(s: string) => el.querySelector(s) as T
  const starsG = q<SVGGElement>('[data-stars]'), knob = q<HTMLElement>('.sky-knob')
  const rays = q<SVGGElement>('[data-rays]'), corona = q<SVGCircleElement>('[data-corona]')
  const body = q<SVGCircleElement>('[data-body]'), occ = q<SVGCircleElement>('[data-occ]'), bead = q<SVGCircleElement>('[data-bead]')

  let t = opts.dark ? 1 : 0
  let dark = opts.dark
  let raf = 0

  function paint() {
    knob.style.transform = `translateX(${t * TRAVEL}px)`
    // Stars sit on the side the knob leaves, so they show at night.
    starsG.setAttribute('opacity', String(clamp((t - 0.45) / 0.4) * 0.45))
    const night = clamp((t - 0.5) / 0.5)
    const R = lerp(3.9, 5.6, night)
    body.setAttribute('r', String(R))
    occ.setAttribute('r', String(R + 0.6))
    rays.setAttribute('opacity', String(clamp(1 - t * 2.3)))
    rays.setAttribute('transform', `rotate(${t * 90} ${C} ${C}) translate(${C} ${C}) scale(${lerp(1, 0.55, clamp(t * 2))}) translate(${-C} ${-C})`)
    // The moon's disc comes in from the upper right, sits dead centre at totality, then moves on to leave a crescent.
    const inn = 1 - (1 - clamp(t / 0.5)) ** 2
    const [dx, dy] = t <= 0.5 ? [lerp(12, 0, inn), lerp(-5, 0, inn)] : [lerp(0, 3.4, night), lerp(0, -2.6, night)]
    occ.setAttribute('cx', String(C + dx))
    occ.setAttribute('cy', String(C + dy))
    const total = clamp(1 - Math.abs(t - 0.5) / 0.12)
    corona.setAttribute('r', String(R + 1.3))
    corona.setAttribute('opacity', String(total * 0.9))
    // Diamond ring: one bright bead on the edge just before and after totality.
    const b = Math.max(clamp(1 - Math.abs(t - 0.44) / 0.035), clamp(1 - Math.abs(t - 0.56) / 0.035))
    bead.setAttribute('cx', String(C - (R + 0.4) * 0.8))
    bead.setAttribute('cy', String(C + (R + 0.4) * 0.6))
    bead.setAttribute('opacity', String(b))
    el.setAttribute('aria-checked', String(dark))
  }

  function cross(next: number) {
    const d = next >= 0.5
    if (d !== dark) { dark = d; el.setAttribute('aria-checked', String(dark)); opts.onChange(dark, el) }
  }

  const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  function go(to: number, report = true) {
    cancelAnimationFrame(raf)
    const from = t
    // The page starts changing with the knob, so both finish together.
    if (report) cross(to)
    if (reduced() || from === to) { t = to; paint(); return }
    const dur = SKY_MS * Math.max(0.35, Math.abs(to - from))
    const start = performance.now()
    const step = (now: number) => {
      const u = clamp((now - start) / dur)
      t = lerp(from, to, ease(u))
      paint()
      if (u < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
  }

  // Click plays it; drag scrubs it.
  let downX = 0, startT = 0, drag = false, pid = -1, swallow = false
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return
    downX = e.clientX; startT = t; drag = false; pid = e.pointerId
  }
  const onMove = (e: PointerEvent) => {
    if (e.pointerId !== pid) return
    const dx = e.clientX - downX
    if (!drag && Math.abs(dx) > 3) { drag = true; cancelAnimationFrame(raf); try { el.setPointerCapture(pid) } catch { /* gone */ } }
    if (!drag) return
    t = clamp(startT + dx / TRAVEL)
    paint()
  }
  const onUp = (e: PointerEvent) => {
    if (e.pointerId !== pid) return
    pid = -1
    if (!drag) return
    drag = false; swallow = true
    go(t >= 0.5 ? 1 : 0)
  }
  const onClick = () => {
    if (swallow) { swallow = false; return }
    go(dark ? 0 : 1)
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' && !dark) { e.preventDefault(); go(1) }
    if (e.key === 'ArrowLeft' && dark) { e.preventDefault(); go(0) }
  }
  el.addEventListener('pointerdown', onDown)
  el.addEventListener('pointermove', onMove)
  el.addEventListener('pointerup', onUp)
  el.addEventListener('pointercancel', onUp)
  el.addEventListener('click', onClick)
  el.addEventListener('keydown', onKey)
  paint()

  return {
    el,
    set(next, animate = true) {
      if (next === dark && (t === 0 || t === 1)) return
      dark = next
      if (animate) go(next ? 1 : 0, false)
      else { cancelAnimationFrame(raf); t = next ? 1 : 0; paint() }
    },
    destroy() {
      cancelAnimationFrame(raf)
      el.remove()
    },
  }
}
