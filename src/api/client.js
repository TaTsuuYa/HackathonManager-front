import axios from 'axios'
import { getToken, clearToken } from '../utils/tokenStorage'
import { emitUnauthorized } from './authEvents'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5042',
})

client.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  // Several endpoints take only query params with no body (e.g. auth/token,
  // auth/register, teams/{id}/members). Axios still attaches a default
  // Content-Type: application/json header for POST/PUT, which ASP.NET Core
  // rejects with 415 Unsupported Media Type since there's no body to match it.
  if (config.data === null || config.data === undefined) {
    config.headers.delete('Content-Type')
  }
  return config
})

function normalizeError(error) {
  const response = error.response
  if (!response) {
    return { status: 0, message: 'Network error — is the API reachable?', fieldErrors: null }
  }

  const data = response.data

  // Business-rule rejection: plain text body, not JSON.
  if (typeof data === 'string' && data.trim() !== '') {
    return { status: response.status, message: data, fieldErrors: null }
  }

  // ValidationProblemDetails: { errors: { Field: [messages] } }
  if (data && typeof data === 'object' && data.errors) {
    const fieldErrors = data.errors
    const firstMessage = Object.values(fieldErrors)[0]?.[0]
    return {
      status: response.status,
      message: firstMessage || data.title || 'Validation failed.',
      fieldErrors,
    }
  }

  // Generic ProblemDetails: { title, detail }
  if (data && typeof data === 'object') {
    return {
      status: response.status,
      message: data.detail || data.title || 'Something went wrong.',
      fieldErrors: null,
    }
  }

  return { status: response.status, message: 'Something went wrong.', fieldErrors: null }
}

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalized = normalizeError(error)
    if (normalized.status === 401) {
      clearToken()
      emitUnauthorized()
    }
    return Promise.reject(normalized)
  }
)

export default client
