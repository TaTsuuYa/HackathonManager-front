import client from './client'

export function listSubmissions(filters = {}) {
  return client.get('/api/submissions', { params: filters }).then((res) => res.data)
}

export function getSubmission(id) {
  return client.get(`/api/submissions/${id}`).then((res) => res.data)
}

export function createSubmission(dto) {
  return client.post('/api/submissions', dto).then((res) => res.data)
}

export function deleteSubmission(id) {
  return client.delete(`/api/submissions/${id}`).then((res) => res.data)
}
