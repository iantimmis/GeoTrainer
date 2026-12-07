import { pointPickers } from './pointPickers'
import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { Place } from '../game/types'
import './DragTray.css'

interface Props {
  /** Names waiting to be placed, in the order they are offered. */
  chips: Place[]
  /** The chip picked up by a tap, waiting for a tap on a place. */
  held?: string
  onHold: (id: string | undefined) => void
  /** A chip was dropped on a place. */
  onDrop: (chipId: string, placeId: string) => void
  /** The place currently under a dragged chip, for highlighting. */
  onHover: (placeId: string | undefined) => void
}

interface Drag {
  id: string
  x: number
  y: number
  moved: boolean
}

/** Read the place under a screen point from the boards' data-place attributes, or ask a 3D board. */
function placeAt(x: number, y: number): string | undefined {
  const target = document.elementFromPoint(x, y)
  const picker = target && pointPickers.get(target)
  if (picker) return picker(x, y)
  const el = target?.closest('[data-place]')
  return el?.getAttribute('data-place') ?? undefined
}

/**
 * Name chips to drag onto the board. Dragging and dropping places a name;
 * a tap picks a chip up so the next tap on a place drops it there.
 */
export function DragTray({ chips, held, onHold, onDrop, onHover }: Props) {
  const [drag, setDrag] = useState<Drag>()
  const start = useRef<{ x: number; y: number }>(undefined)

  const down = (id: string) => (e: ReactPointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    start.current = { x: e.clientX, y: e.clientY }
    setDrag({ id, x: e.clientX, y: e.clientY, moved: false })
  }

  const move = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!drag || !start.current) return
    const moved = drag.moved || Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 6
    setDrag({ ...drag, x: e.clientX, y: e.clientY, moved })
    if (moved) onHover(placeAt(e.clientX, e.clientY))
  }

  const up = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!drag) return
    if (drag.moved) {
      const place = placeAt(e.clientX, e.clientY)
      if (place) onDrop(drag.id, place)
      onHold(undefined)
    } else {
      onHold(held === drag.id ? undefined : drag.id)
    }
    onHover(undefined)
    setDrag(undefined)
  }

  return (
    <>
      <ul className="drag-tray" aria-label="Names to place">
        {chips.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              className={`drag-chip${held === p.id ? ' is-held' : ''}${drag?.id === p.id && drag.moved ? ' is-lifted' : ''}`}
              aria-pressed={held === p.id}
              onPointerDown={down(p.id)}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={() => {
                setDrag(undefined)
                onHover(undefined)
              }}
            >
              {p.name}
            </button>
          </li>
        ))}
      </ul>
      {drag?.moved && (
        <div className="drag-ghost" style={{ left: drag.x, top: drag.y }} aria-hidden="true">
          {chips.find((p) => p.id === drag.id)?.name}
        </div>
      )}
    </>
  )
}
