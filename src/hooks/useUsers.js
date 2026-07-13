import { useFetch } from './useFetch'
import { listUsers, getUser } from '../api/users'

// The list endpoint returns a paginated envelope { page, total, itemsPerPage,
// totalPages, items }. Callers that only want the array keep working
// unchanged via `data`; pages that render pagination controls read `meta`.
export function useUsers(filters = {}, enabled = true) {
  const key = JSON.stringify(filters)
  const { data, loading, error, refetch } = useFetch(enabled ? () => listUsers(filters) : null, [key, enabled])
  return {
    data: data?.items ?? null,
    meta: data ? { page: data.page, total: data.total, itemsPerPage: data.itemsPerPage, totalPages: data.totalPages } : null,
    loading,
    error,
    refetch,
  }
}

export function useUser(id) {
  return useFetch(id ? () => getUser(id) : null, [id])
}
