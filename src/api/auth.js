import client from './client'

// The swagger spec documents these as query params, but the live backend
// actually binds them from a JSON body (verified against the running API).
export async function login(username, password) {
  const res = await client.post('/api/auth/token', { username, password })
  return res.data
}

export async function register(username, displayName, password) {
  const res = await client.post('/api/auth/register', { username, displayName, password })
  return res.data
}

export async function changePassword(currentPassword, newPassword) {
  const res = await client.put('/api/auth/password', { currentPassword, newPassword })
  return res.data
}
