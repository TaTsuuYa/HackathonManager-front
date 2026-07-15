export function formatDate(date, lang) {
  return new Date(date).toLocaleDateString(lang)
}

export function formatDateTime(date, lang) {
  return new Date(date).toLocaleString(lang)
}
