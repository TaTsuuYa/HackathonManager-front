import client from './client'

export async function listSubmissions(filters = {}) {
  const res = await client.get('/api/submissions', { params: filters })
  return res.data
}

export async function getSubmission(id) {
  const res = await client.get(`/api/submissions/${id}`)
  return res.data
}

export async function createSubmission(dto) {
  const res = await client.post('/api/submissions', dto)
  return res.data
}

export async function deleteSubmission(id) {
  const res = await client.delete(`/api/submissions/${id}`)
  return res.data
}
