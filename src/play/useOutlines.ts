import { useEffect, useState } from 'react'

/** Each place's outline paths, loaded once when Outline mode needs them. */
export function useOutlines(load: (() => Promise<Map<string, string[]>>) | undefined) {
  const [outlines, setOutlines] = useState<Map<string, string[]>>()
  useEffect(() => {
    if (!load) return
    let live = true
    load().then((byId) => live && setOutlines(byId))
    return () => {
      live = false
    }
  }, [load])
  return outlines
}
