import client from './client'

// The swagger spec documents these as query params, but the live backend
// actually binds them from a JSON body (verified against the running API).
export function login(username, password) {
  return client.post('/api/auth/token', { username, password }).then((res) => res.data)
}

export function register(username, displayName, password) {
  return client.post('/api/auth/register', { username, displayName, password }).then((res) => res.data)
}

export function changePassword(currentPassword, newPassword) {
  return client.put('/api/auth/password', { currentPassword, newPassword }).then((res) => res.data)
}
