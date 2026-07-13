import client from './client'

export function listUsers(filters = {}) {
  return client.get('/api/users', { params: filters }).then((res) => res.data)
}

export function getUser(id) {
  return client.get(`/api/users/${id}`).then((res) => res.data)
}

export function createUser(dto) {
  return client.post('/api/users', dto).then((res) => res.data)
}

export function updateUser(id, dto) {
  return client.put(`/api/users/${id}`, dto).then((res) => res.data)
}

export function deleteUser(id) {
  return client.delete(`/api/users/${id}`).then((res) => res.data)
}

export function resetPassword(userId, password) {
  return client.put('/api/users/password', null, { params: { userId, password } }).then((res) => res.data)
}
