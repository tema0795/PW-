import { useState, useEffect } from "react"

/**
 * Delays updating the returned value until `delayMs` has elapsed
 * since the last change to `value`. Prevents excessive API requests on typing.
 */
export function useDebouncedValue<T>(value: T, delayMs = 250): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(value)
    }, delayMs)

    return () => clearTimeout(timer)
  }, [value, delayMs])

  return debounced
}
