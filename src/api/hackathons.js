import client from './client'

export async function listHackathons(filters = {}) {
  const res = await client.get('/api/hackathons', { params: filters })
  return res.data
}

export async function getHackathon(id) {
  const res = await client.get(`/api/hackathons/${id}`)
  return res.data
}

export async function createHackathon(dto) {
  const res = await client.post('/api/hackathons', dto)
  return res.data
}

export async function updateHackathon(id, dto) {
  const res = await client.put(`/api/hackathons/${id}`, dto)
  return res.data
}

export async function deleteHackathon(id) {
  const res = await client.delete(`/api/hackathons/${id}`)
  return res.data
}
