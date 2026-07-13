import { useCallback, useEffect, useRef, useState } from 'react'

// Below this, a fetch feels instant — don't bother showing a loading state at all.
const SHOW_DELAY_MS = 150
// Once shown, keep it up for at least this long so it doesn't flash off immediately.
const MIN_VISIBLE_MS = 400

// Generic data-fetching hook backing all per-resource list/detail hooks.
// `fetchFn` is called with an AbortSignal-free contract — it must return a promise.
// Pass `null`/`undefined` as `fetchFn` to skip fetching entirely (e.g. detail hooks with no id yet).
export function useFetch(fetchFn, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [version, setVersion] = useState(0)
  const shownAtRef = useRef(null)

  const refetch = useCallback(() => setVersion((v) => v + 1), [])

  useEffect(() => {
    if (!fetchFn) {
      setLoading(false)
      return
    }

    let cancelled = false
    let hideTimer
    setError(null)

    const showTimer = setTimeout(() => {
      if (cancelled) return
      shownAtRef.current = Date.now()
      setLoading(true)
    }, SHOW_DELAY_MS)

    function settle(apply) {
      if (cancelled) return
      clearTimeout(showTimer)
      apply()

      if (shownAtRef.current === null) {
        // Never became visible (fast fetch) — nothing to hide.
        return
      }
      const remaining = MIN_VISIBLE_MS - (Date.now() - shownAtRef.current)
      shownAtRef.current = null
      if (remaining > 0) {
        hideTimer = setTimeout(() => {
          if (!cancelled) setLoading(false)
        }, remaining)
      } else {
        setLoading(false)
      }
    }

    fetchFn()
      .then((result) => settle(() => !cancelled && setData(result)))
      .catch((err) => settle(() => !cancelled && setError(err)))

    return () => {
      cancelled = true
      clearTimeout(showTimer)
      clearTimeout(hideTimer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, version])

  return { data, loading, error, refetch }
}
