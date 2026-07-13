import client from './client'

export function listEvaluations(filters = {}) {
  return client.get('/api/evaluations', { params: filters }).then((res) => res.data)
}

export function getEvaluation(id) {
  return client.get(`/api/evaluations/${id}`).then((res) => res.data)
}

export function createEvaluation(dto) {
  return client.post('/api/evaluations', dto).then((res) => res.data)
}

export function deleteEvaluation(id) {
  return client.delete(`/api/evaluations/${id}`).then((res) => res.data)
}
