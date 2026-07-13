// Reads page/pageSize from a shared useQueryParams() instance ({ get, update })
// and clamps pageSize to the API's accepted range (1-100). Takes the caller's
// get/update so every param change for a given action — including resetting
// to page 1 — commits through the same atomic update() call.
export function usePagination({ get, update }, defaultPageSize = 10) {
  const page = Math.max(1, Number(get('page', '1')) || 1)
  const pageSize = Math.min(100, Math.max(1, Number(get('pageSize', String(defaultPageSize))) || defaultPageSize))

  function setPage(next) {
    update({ page: next === 1 ? '' : next })
  }

  function setPageSize(next) {
    update({ pageSize: next === defaultPageSize ? '' : next, page: '' })
  }

  return { page, pageSize, setPage, setPageSize }
}
