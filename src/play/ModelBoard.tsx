import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { ModelData, Place } from '../game/types'
import { Renderer, type Camera, type PartStyle } from '../model3d/renderer'
import { pointPickers } from './pointPickers'
import './MapBoard.css'
import './ModelBoard.css'

type View = 'whole' | 'clear' | 'deep'
const VIEWS: { id: View; label: string }[] = [
  { id: 'whole', label: 'Whole' },
  { id: 'clear', label: 'See-through' },
  { id: 'deep', label: 'Inside' },
]
const VIEW_KEY = 'memtrainer.modelView'

interface Props {
  load: () => Promise<ModelData>
  places: Place[]
  found: ReadonlySet<string>
  latest?: string
  missed: ReadonlySet<string>
  skipped?: ReadonlySet<string>
  wrong?: string
  highlight?: string
  /** Give each part its own faint tint before it is named; hard mode shows them all alike. */
  tints: boolean
  /** Name parts under the pointer, once the run is over. */
  reveal: boolean
  onPick?: (id: string) => void
}

type Rgb = [number, number, number]
const hex = (h: string): Rgb => {
  const m = h.trim().replace('#', '')
  return [0, 2, 4].map((i) => parseInt(m.slice(i, i + 2), 16) / 255) as Rgb
}
const mixRgb = (a: Rgb, b: Rgb, t: number): Rgb => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as Rgb

/** Faint hues that tell neighbouring parts apart without saying which is which. */
const TINTS = ['#c98f7a', '#7fa7c9', '#9cc08a', '#c9b47a', '#a98fc9', '#7ac9bd', '#c97a9e', '#8f9cc9']

function useModel(load: () => Promise<ModelData>) {
  const [model, setModel] = useState<ModelData>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let live = true
    load().then(
      (m) => live && setModel(m),
      () => live && setFailed(true),
    )
    return () => {
      live = false
    }
  }, [load])
  return { model, failed }
}

/** A model you turn by dragging, with parts that fill in as they are named. */
export function ModelBoard(props: Props) {
  const { model, failed } = useModel(props.load)
  if (failed) return <p className="map-status">The model didn’t load. Reload the page to try again.</p>
  if (!model) return <p className="map-status">Building the model…</p>
  return <ModelCanvas model={model} {...props} />
}

function ModelCanvas({
  model,
  places,
  found,
  latest,
  missed,
  skipped,
  wrong,
  highlight,
  tints,
  reveal,
  onPick,
}: Props & { model: ModelData }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const renderer = useRef<Renderer>(null)
  const camera = useRef<Camera>({ ...model.camera })
  const [glFailed, setGlFailed] = useState(false)
  const [view, setView] = useState<View>(() => {
    try {
      const v = localStorage.getItem(VIEW_KEY)
      if (v === 'whole' || v === 'clear' || v === 'deep') return v
    } catch {
      // Private browsing: start see-through.
    }
    return 'clear'
  })
  const [hover, setHover] = useState<{ id: string; x: number; y: number }>()
  const frame = useRef(0)
  const flash = useRef<{ id: string; at: number; color: 'good' | 'bad' }>(undefined)
  const background = useRef<Rgb>([0.05, 0.08, 0.15])
  const styleFor = useRef<(now: number) => Map<string, PartStyle>>(() => new Map())

  const choose = (v: View) => {
    setView(v)
    try {
      localStorage.setItem(VIEW_KEY, v)
    } catch {
      // Not remembered.
    }
  }

  const paint = () => {
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame((now) => {
      const r = renderer.current
      if (!r) return
      r.draw(camera.current, styleFor.current(now), background.current)
      if (flash.current && now - flash.current.at < 900) paint()
    })
  }

  // Set up WebGL once, sized to the canvas's box at the screen's pixel density.
  useEffect(() => {
    const el = canvas.current!
    let r: Renderer
    try {
      r = new Renderer(el)
    } catch {
      setGlFailed(true)
      return
    }
    r.setParts(model.parts)
    renderer.current = r
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      el.width = Math.round(el.clientWidth * dpr)
      el.height = Math.round(el.clientHeight * dpr)
      paint()
    }
    const observer = new ResizeObserver(fit)
    observer.observe(el)
    fit()
    return () => {
      observer.disconnect()
      r.dispose()
      renderer.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model])

  useEffect(() => {
    if (latest) flash.current = { id: latest, at: performance.now(), color: 'good' }
  }, [latest])
  useEffect(() => {
    if (wrong) flash.current = { id: wrong, at: performance.now(), color: 'bad' }
  }, [wrong])

  // Work out each part's look from the run, and redraw whenever it changes.
  const css = canvas.current ? getComputedStyle(canvas.current) : undefined
  const v = (name: string, fallback: string) => css?.getPropertyValue(name).trim() || fallback
  const land = mixRgb(hex(v('--land', '#33425f')), hex('#e7edf8'), 0.42)
  const ahead = hex(v('--ahead', '#3ad47c'))
  const aheadDeep = hex(v('--ahead-deep', '#1f8f50'))
  const behind = hex(v('--behind', '#ff5b61'))
  const behindDeep = hex(v('--behind-deep', '#a8323a'))
  const skippedDeep = hex(v('--skipped-deep', '#686d78'))
  background.current = hex(v('--sea', '#0d1830'))
  const ids = [...new Set(model.parts.map((p) => p.id))]
  const pointed = highlight ?? hover?.id
  styleFor.current = (now) => {
    const styles = new Map<string, PartStyle>()
    ids.forEach((id, i) => {
      const shell = model.shell.has(id)
      if (shell && view === 'deep') return
      let color = tints ? mixRgb(land, hex(TINTS[i % TINTS.length]), 0.22) : land
      if (found.has(id)) color = mixRgb(aheadDeep, ahead, 0.25)
      else if (missed.has(id)) color = behindDeep
      else if (skipped?.has(id)) color = skippedDeep
      let glow = pointed === id && (onPick || reveal) ? 0.55 : 0
      const f = flash.current
      if (f?.id === id && now - f.at < 900) {
        const t = 1 - (now - f.at) / 900
        glow = Math.max(glow, t * 1.6)
        if (f.color === 'bad') color = mixRgb(color, behind, t)
      }
      const alpha = shell && view === 'clear' ? (found.has(id) ? 0.4 : 0.3) : 1
      styles.set(id, { color, alpha, glow })
    })
    return styles
  }
  useEffect(paint)

  /** The part under a point in the page, looking through see-through parts first. */
  const partAt = (clientX: number, clientY: number) => {
    const el = canvas.current
    const r = renderer.current
    if (!el || !r) return undefined
    const box = el.getBoundingClientRect()
    const scale = el.width / box.width
    const inner = ids.filter((id) => !model.shell.has(id))
    const shell = ids.filter((id) => model.shell.has(id))
    const groups = view === 'whole' ? [ids] : view === 'clear' ? [inner, shell] : [inner]
    return r.pick(camera.current, (clientX - box.left) * scale, (clientY - box.top) * scale, groups)
  }

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    pointPickers.set(el, partAt)
    return () => {
      pointPickers.delete(el)
    }
  })

  // Dragging turns the model; a tap without much movement picks a part.
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef({ moved: 0, spread: 0 })
  const down = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    gesture.current.moved = 0
    gesture.current.spread = spread()
  }
  const spread = () => {
    const [a, b] = [...pointers.current.values()]
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
  }
  const move = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const last = pointers.current.get(e.pointerId)
    if (!last) {
      if (onPick || reveal) {
        const id = partAt(e.clientX, e.clientY)
        setHover(id ? { id, x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY } : undefined)
      }
      return
    }
    const dx = e.clientX - last.x
    const dy = e.clientY - last.y
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    gesture.current.moved += Math.abs(dx) + Math.abs(dy)
    const cam = camera.current
    if (pointers.current.size >= 2) {
      const s = spread()
      if (gesture.current.spread) cam.distance = clampDistance(cam.distance * (gesture.current.spread / s))
      gesture.current.spread = s
    } else {
      cam.yaw += dx * 0.009
      cam.pitch = Math.max(-1.4, Math.min(1.4, cam.pitch + dy * 0.009))
    }
    setHover(undefined)
    paint()
  }
  const up = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const wasTap = pointers.current.size === 1 && gesture.current.moved < 6
    pointers.current.delete(e.pointerId)
    gesture.current.spread = spread()
    if (wasTap && onPick) {
      const id = partAt(e.clientX, e.clientY)
      if (id) onPick(id)
    }
  }
  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      camera.current.distance = clampDistance(camera.current.distance * Math.exp(e.deltaY * 0.0015))
      paint()
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  })

  const reset = () => {
    camera.current = { ...model.camera }
    paint()
  }
  const name = hover && reveal ? places.find((p) => p.id === hover.id)?.name : undefined

  if (glFailed) return <p className="map-status">This browser can’t draw 3D models.</p>
  return (
    <div className="model-viewport">
      <canvas
        ref={canvas}
        className={`model-board${hover && onPick ? ' is-pointing' : ''}`}
        aria-label="3D model. Drag to turn it, scroll or pinch to zoom."
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onPointerLeave={() => setHover(undefined)}
      />
      {name && (
        <span className="model-tip" style={{ left: hover!.x, top: hover!.y }}>
          {name}
        </span>
      )}
      <div className="map-view" role="group" aria-label="View">
        {VIEWS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            className="map-view-button"
            aria-pressed={view === id}
            onClick={() => choose(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="map-zoom" role="group" aria-label="Camera">
        <button type="button" className="map-zoom-button is-reset" onClick={reset}>
          Reset view
        </button>
      </div>
    </div>
  )
}

const clampDistance = (d: number) => Math.max(1.8, Math.min(7, d))
