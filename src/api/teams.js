import client from './client'

export function listTeams(filters = {}) {
  return client.get('/api/teams', { params: filters }).then((res) => res.data)
}

export function getTeam(id) {
  return client.get(`/api/teams/${id}`).then((res) => res.data)
}

export function createTeam(dto) {
  return client.post('/api/teams', dto).then((res) => res.data)
}

export function updateTeam(id, dto) {
  return client.put(`/api/teams/${id}`, dto).then((res) => res.data)
}

export function deleteTeam(id) {
  return client.delete(`/api/teams/${id}`).then((res) => res.data)
}

export function joinTeam(id) {
  return client.post(`/api/teams/${id}/members`).then((res) => res.data)
}

export function leaveTeam(id) {
  return client.delete(`/api/teams/${id}/members`).then((res) => res.data)
}

export function kickMember(teamId, memberId) {
  return client.delete(`/api/teams/${teamId}/members/${memberId}`).then((res) => res.data)
}
