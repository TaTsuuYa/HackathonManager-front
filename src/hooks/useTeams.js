import { useFetch } from './useFetch'
import { listTeams, getTeam } from '../api/teams'

// The list endpoint returns a paginated envelope { page, total, itemsPerPage,
// totalPages, items }. Callers that only want the array keep working
// unchanged via `data`; pages that render pagination controls read `meta`.
export function useTeams(filters = {}, enabled = true) {
  const key = JSON.stringify(filters)
  const { data, loading, error, refetch } = useFetch(enabled ? () => listTeams(filters) : null, [key, enabled])
  return {
    data: data?.items ?? null,
    meta: data ? { page: data.page, total: data.total, itemsPerPage: data.itemsPerPage, totalPages: data.totalPages } : null,
    loading,
    error,
    refetch,
  }
}

export function useTeam(id) {
  return useFetch(id ? () => getTeam(id) : null, [id])
}
