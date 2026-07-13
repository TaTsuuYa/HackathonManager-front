import { useFetch } from './useFetch'
import { listSubmissions, getSubmission } from '../api/submissions'

// The list endpoint returns a paginated envelope { page, total, itemsPerPage,
// totalPages, items }. Callers that only want the array keep working
// unchanged via `data`; pages that render pagination controls read `meta`.
export function useSubmissions(filters = {}, enabled = true) {
  const key = JSON.stringify(filters)
  const { data, loading, error, refetch } = useFetch(enabled ? () => listSubmissions(filters) : null, [key, enabled])
  return {
    data: data?.items ?? null,
    meta: data ? { page: data.page, total: data.total, itemsPerPage: data.itemsPerPage, totalPages: data.totalPages } : null,
    loading,
    error,
    refetch,
  }
}

export function useSubmission(id) {
  return useFetch(id ? () => getSubmission(id) : null, [id])
}
