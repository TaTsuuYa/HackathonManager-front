import i18n from '../i18n'

function toDate(value) {
  if (!value) return null
  if (typeof value.toDate === 'function') return value.toDate()
  return new Date(value)
}

export function required(value) {
  if (value === null || value === undefined) return i18n.t('validators.required')
  if (typeof value === 'string' && value.trim() === '') return i18n.t('validators.required')
  return null
}

export function inRange(value, min, max) {
  if (value === null || value === undefined || value === '') return null
  const num = Number(value)
  if (Number.isNaN(num)) return i18n.t('validators.mustBeNumber')
  if (num < min || num > max) return i18n.t('validators.inRange', { min, max })
  return null
}

export function isFutureDate(value) {
  const date = toDate(value)
  if (!date) return null
  return date.getTime() > Date.now() ? null : i18n.t('validators.mustBeFutureDate')
}

export function isAfterDate(value, otherValue) {
  const date = toDate(value)
  const other = toDate(otherValue)
  if (!date || !other) return null
  return date.getTime() > other.getTime() ? null : i18n.t('validators.mustBeAfterStartDate')
}

export function isValidUrl(value) {
  if (!value) return null
  let parsed
  try {
    parsed = new URL(value)
  } catch {
    return i18n.t('validators.mustBeValidUrl')
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) return i18n.t('validators.urlMustStartWithHttp')
  if (!parsed.hostname) return i18n.t('validators.urlMustHaveHost')
  if (!parsed.hostname.includes('.')) return i18n.t('validators.urlHostLooksInvalid')
  return null
}

export function withinGracePeriod(date, minutes) {
  const target = toDate(date)
  if (!target) return true
  return target.getTime() + minutes * 60 * 1000 > Date.now()
}
