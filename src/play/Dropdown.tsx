import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

export interface DropdownOption {
  id: string
  /** What the option shows in the open menu. */
  content: ReactNode
  /** Plain words for screen readers and tooltips. */
  label: string
}

interface Props {
  /** What the closed button shows. */
  value: ReactNode
  /** Names the choice, e.g. "Mode", for screen readers. */
  name: string
  options: DropdownOption[]
  selected: string
  onSelect: (id: string) => void
  buttonClassName: string
  /** Let the menu span its positioned ancestor instead of sitting under the button. */
  wide?: boolean
}

/** A button that opens a list of choices; Escape, a click elsewhere or a pick closes it. */
export function Dropdown({ value, name, options, selected, onSelect, buttonClassName, wide = false }: Props) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLSpanElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    list.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus()
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && open) {
      e.stopPropagation()
      setOpen(false)
      root.current?.querySelector<HTMLButtonElement>('button')?.focus()
      return
    }
    if (!open) return
    const items = [...(list.current?.querySelectorAll<HTMLButtonElement>('[role="option"]') ?? [])]
    const at = items.indexOf(document.activeElement as HTMLButtonElement)
    // A letter jumps to the next option starting with it, for long lists like every country.
    if (/^[a-z]$/i.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const starts = (b: HTMLButtonElement) => b.textContent?.trim().toLowerCase().startsWith(e.key.toLowerCase())
      const next = [...items.slice(at + 1), ...items.slice(0, at + 1)].find(starts)
      next?.focus()
      return
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    items[(at + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus()
  }

  return (
    <span className={`dropdown${wide ? ' is-wide' : ''}`} ref={root} onKeyDown={onKey}>
      <button
        type="button"
        className={buttonClassName}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`${name}: ${options.find((o) => o.id === selected)?.label ?? ''}`}
        onClick={() => setOpen(!open)}
      >
        {value}
        <svg className="dropdown-chevron" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M3 4.5 6 7.5l3-3" />
        </svg>
      </button>
      {open && (
        <div className="dropdown-menu" role="listbox" id={id} aria-label={name} ref={list}>
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              role="option"
              aria-selected={o.id === selected}
              title={o.label}
              className="dropdown-option"
              onClick={() => {
                setOpen(false)
                if (o.id !== selected) onSelect(o.id)
              }}
            >
              {o.content}
            </button>
          ))}
        </div>
      )}
    </span>
  )
}
