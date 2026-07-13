function toDate(value) {
  if (!value) return null
  if (typeof value.toDate === 'function') return value.toDate()
  return new Date(value)
}

export function required(value) {
  if (value === null || value === undefined) return 'This field is required.'
  if (typeof value === 'string' && value.trim() === '') return 'This field is required.'
  return null
}

export function inRange(value, min, max) {
  if (value === null || value === undefined || value === '') return null
  const num = Number(value)
  if (Number.isNaN(num)) return 'Must be a number.'
  if (num < min || num > max) return `Must be between ${min} and ${max}.`
  return null
}

export function isFutureDate(value) {
  const date = toDate(value)
  if (!date) return null
  return date.getTime() > Date.now() ? null : 'Must be in the future.'
}

export function isAfterDate(value, otherValue) {
  const date = toDate(value)
  const other = toDate(otherValue)
  if (!date || !other) return null
  return date.getTime() > other.getTime() ? null : 'Must be after the start date.'
}

export function isValidUrl(value) {
  if (!value) return null
  let parsed
  try {
    parsed = new URL(value)
  } catch {
    return 'Must be a valid URL.'
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) return 'URL must start with http or https.'
  if (!parsed.hostname) return 'URL must have a host.'
  if (!parsed.hostname.includes('.')) return 'URL host looks invalid.'
  return null
}

export function withinGracePeriod(date, minutes) {
  const target = toDate(date)
  if (!target) return true
  return target.getTime() + minutes * 60 * 1000 > Date.now()
}
