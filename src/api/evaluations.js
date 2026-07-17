import client from './client'

export async function listEvaluations(filters = {}) {
  const res = await client.get('/api/evaluations', { params: filters })
  return res.data
}

export async function getEvaluation(id) {
  const res = await client.get(`/api/evaluations/${id}`)
  return res.data
}

export async function createEvaluation(dto) {
  const res = await client.post('/api/evaluations', dto)
  return res.data
}

export async function deleteEvaluation(id) {
  const res = await client.delete(`/api/evaluations/${id}`)
  return res.data
}
