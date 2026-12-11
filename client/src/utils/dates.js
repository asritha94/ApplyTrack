export function getLocalDateInputValue(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function toDateInputValue(value) {
  return new Date(value).toISOString().slice(0, 10)
}

export function formatCalendarDate(value, options) {
  return new Intl.DateTimeFormat('en', {
    timeZone: 'UTC',
    ...options,
  }).format(new Date(value))
}
