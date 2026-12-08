const dateFormat = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fr-FR', options)

const SHORT = dateFormat({ day: 'numeric', month: 'short' })
const WEEKDAY = dateFormat({ weekday: 'long', day: 'numeric', month: 'short' })
const LONG = dateFormat({ weekday: 'long', day: 'numeric', month: 'long' })

export function formatClock(sec: number): string {
  const total = Math.max(0, Math.floor(sec))
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export function formatLongDate(d: Date): string {
  const text = LONG.format(d)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export const formatShortDate = (d: Date): string => SHORT.format(d)

export const formatWeekdayDate = (d: Date): string => WEEKDAY.format(d)

export function formatTotalTime(sec: number): string {
  if (sec < 3600) return `${Math.round(sec / 60)} min`
  const hours = Math.round((sec / 3600) * 10) / 10
  return `${String(hours).replace('.', ',')} h`
}

export function greeting(d: Date): 'Bonjour' | 'Bonsoir' {
  return d.getHours() >= 18 ? 'Bonsoir' : 'Bonjour'
}

export function secondsText(sec: number): string {
  if (sec < 60) return `${sec} s`
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return s === 0 ? `${m} min` : `${m} min ${s}`
}
