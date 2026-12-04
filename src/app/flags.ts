/** Switches for trying one design against another. Set with a URL parameter, e.g. ?controls=pickers, and remembered. */
export type ControlsStyle = 'sentence' | 'pickers'

const KEY = 'geotrainer:controls'
const STYLES: ControlsStyle[] = ['sentence', 'pickers']

/** How the game page shows region, mode and difficulty: a sentence of choices, or three labelled pickers. */
export function controlsStyle(): ControlsStyle {
  const asked = new URLSearchParams(window.location.search).get('controls') as ControlsStyle | null
  try {
    if (asked && STYLES.includes(asked)) localStorage.setItem(KEY, asked)
    const kept = localStorage.getItem(KEY) as ControlsStyle | null
    return kept && STYLES.includes(kept) ? kept : 'sentence'
  } catch {
    return asked && STYLES.includes(asked) ? asked : 'sentence'
  }
}
