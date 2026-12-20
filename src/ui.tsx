import { useState } from 'react'

export const img = (k: string) => `${import.meta.env.BASE_URL}assets/${k}.webp`

const PRE = 'exam1:'
export function read<T>(key: string, init: T): T {
  try {
    const s = localStorage.getItem(PRE + key)
    return s ? (JSON.parse(s) as T) : init
  } catch {
    return init
  }
}
/** kept in the browser, so nothing is lost when the page is closed or reloaded */
export function useSaved<T>(key: string, init: T) {
  const [v, setV] = useState<T>(() => read(key, init))
  const set = (x: T) => {
    setV(x)
    try {
      localStorage.setItem(PRE + key, JSON.stringify(x))
    } catch {
      /* private mode */
    }
  }
  return [v, set] as const
}
