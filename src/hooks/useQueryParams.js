import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

// Single source of truth for a page's URL query state. All changes go
// through one `update()` call per user action so multiple param changes
// (e.g. a filter change plus resetting to page 1) commit atomically —
// calling react-router's setSearchParams more than once synchronously in
// the same handler makes the later call silently discard the earlier one,
// since both read the same pre-update params snapshot.
export function useQueryParams() {
  const [searchParams, setSearchParams] = useSearchParams()

  const get = useCallback(
    (key, defaultValue = '') => {
      const raw = searchParams.get(key)
      return raw === null ? defaultValue : raw
    },
    [searchParams]
  )

  const update = useCallback((changes) => {
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev)
        for (const [key, value] of Object.entries(changes)) {
          if (value === '' || value === undefined || value === null) {
            params.delete(key)
          } else {
            params.set(key, String(value))
          }
        }
        return params
      },
      { replace: true }
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setSearchParams])

  return { get, update }
}
