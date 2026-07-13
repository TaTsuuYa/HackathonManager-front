import client from './client'

export function listHackathons(filters = {}) {
  return client.get('/api/hackathons', { params: filters }).then((res) => res.data)
}

export function getHackathon(id) {
  return client.get(`/api/hackathons/${id}`).then((res) => res.data)
}

export function createHackathon(dto) {
  return client.post('/api/hackathons', dto).then((res) => res.data)
}

export function updateHackathon(id, dto) {
  return client.put(`/api/hackathons/${id}`, dto).then((res) => res.data)
}

export function deleteHackathon(id) {
  return client.delete(`/api/hackathons/${id}`).then((res) => res.data)
}
