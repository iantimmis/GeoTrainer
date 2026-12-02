import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import { IDENTITY, panBy, zoomAt, type View } from './zoomPan'

/** Pointer travel, in screen pixels, before a press becomes a pan rather than a click. */
const PAN_THRESHOLD = 5
/** Zoom per pixel of wheel travel. */
const WHEEL_RATE = 0.0025
const BUTTON_STEP = 1.6

/**
 * Drag to pan, wheel or pinch to zoom, for an SVG drawn in a width × height
 * frame. A press that turns into a pan swallows the click that follows, so
 * panning in Click mode never answers.
 */
export function useZoomPan(width: number, height: number) {
  const svg = useRef<SVGSVGElement>(null)
  const [view, setView] = useState<View>(IDENTITY)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const gesture = useRef<{ startX: number; startY: number; panning: boolean; pinch?: number }>(undefined)
  const swallowClick = useRef(false)

  // A new map starts zoomed out.
  const [frame, setFrame] = useState(`${width}x${height}`)
  if (frame !== `${width}x${height}`) {
    setFrame(`${width}x${height}`)
    setView(IDENTITY)
  }

  /** Screen point → frame units, plus how many frame units one screen pixel is. */
  const toFrame = (clientX: number, clientY: number) => {
    const el = svg.current
    const ctm = el?.getScreenCTM()
    if (!el || !ctm) return { x: 0, y: 0, scale: 1 }
    const p = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse())
    return { x: p.x, y: p.y, scale: 1 / ctm.a }
  }

  // React's wheel listener is passive, so the page would scroll too; attach our own.
  useEffect(() => {
    const el = svg.current
    if (!el) return
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      const { x, y } = toFrame(e.clientX, e.clientY)
      const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY
      setView((v) => zoomAt(v, Math.exp(-delta * WHEEL_RATE), x, y, width, height))
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  })

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    swallowClick.current = false
    if (pointers.current.size === 1) {
      gesture.current = { startX: e.clientX, startY: e.clientY, panning: false }
    } else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      gesture.current = { startX: e.clientX, startY: e.clientY, panning: true, pinch: Math.hypot(a.x - b.x, a.y - b.y) }
      e.currentTarget.setPointerCapture(e.pointerId)
    }
  }

  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const last = pointers.current.get(e.pointerId)
    const g = gesture.current
    if (!last || !g) return
    if (!g.panning && Math.hypot(e.clientX - g.startX, e.clientY - g.startY) > PAN_THRESHOLD) {
      g.panning = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    if (!g.panning) return
    swallowClick.current = true
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const { scale } = toFrame(e.clientX, e.clientY)

    if (pointers.current.size >= 2 && g.pinch) {
      // Two fingers: zoom about their midpoint by the change in spread, and follow the midpoint.
      const [a, b] = [...pointers.current.values()]
      const spread = Math.hypot(a.x - b.x, a.y - b.y)
      const mid = toFrame((a.x + b.x) / 2, (a.y + b.y) / 2)
      const factor = spread / g.pinch
      g.pinch = spread
      setView((v) =>
        panBy(
          zoomAt(v, factor, mid.x, mid.y, width, height),
          ((e.clientX - last.x) * scale) / 2,
          ((e.clientY - last.y) * scale) / 2,
          width,
          height,
        ),
      )
      return
    }
    setView((v) => panBy(v, (e.clientX - last.x) * scale, (e.clientY - last.y) * scale, width, height))
  }

  const onPointerEnd = (e: ReactPointerEvent<SVGSVGElement>) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size === 0) gesture.current = undefined
    else if (gesture.current) gesture.current.pinch = undefined
  }

  /** Runs before the shapes' own click handlers, so a pan never counts as a pick. */
  const onClickCapture = (e: ReactMouseEvent) => {
    if (!swallowClick.current) return
    swallowClick.current = false
    e.stopPropagation()
    e.preventDefault()
  }

  const zoomBy = (factor: number) => setView((v) => zoomAt(v, factor, width / 2, height / 2, width, height))

  return {
    svg,
    view,
    zoomed: view.k > 1,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      onClickCapture,
    },
    zoomIn: () => zoomBy(BUTTON_STEP),
    zoomOut: () => zoomBy(1 / BUTTON_STEP),
    reset: () => setView(IDENTITY),
  }
}
