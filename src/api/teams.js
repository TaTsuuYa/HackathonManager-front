import client from './client'

export async function listTeams(filters = {}) {
  const res = await client.get('/api/teams', { params: filters })
  return res.data
}

export async function getTeam(id) {
  const res = await client.get(`/api/teams/${id}`)
  return res.data
}

export async function createTeam(dto) {
  const res = await client.post('/api/teams', dto)
  return res.data
}

export async function updateTeam(id, dto) {
  const res = await client.put(`/api/teams/${id}`, dto)
  return res.data
}

export async function deleteTeam(id) {
  const res = await client.delete(`/api/teams/${id}`)
  return res.data
}

export async function joinTeam(id) {
  const res = await client.post(`/api/teams/${id}/members`)
  return res.data
}

export async function leaveTeam(id) {
  const res = await client.delete(`/api/teams/${id}/members`)
  return res.data
}

export async function kickMember(teamId, memberId) {
  const res = await client.delete(`/api/teams/${teamId}/members/${memberId}`)
  return res.data
}
