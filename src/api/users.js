import client from './client'

export async function listUsers(filters = {}) {
  const res = await client.get('/api/users', { params: filters })
  return res.data
}

export async function getUser(id) {
  const res = await client.get(`/api/users/${id}`)
  return res.data
}

export async function createUser(dto) {
  const res = await client.post('/api/users', dto)
  return res.data
}

export async function updateUser(id, dto) {
  const res = await client.put(`/api/users/${id}`, dto)
  return res.data
}

export async function deleteUser(id) {
  const res = await client.delete(`/api/users/${id}`)
  return res.data
}

export async function resetPassword(userId, password) {
  const res = await client.put('/api/users/password', null, { params: { userId, password } })
  return res.data
}
