import type { ForecastItemDTO } from '../types/weather.types'

export type TemperatureUnit = 'C' | 'F'

export function formatTemperature(celsius: number, unit: TemperatureUnit): string {
  const temperature = unit === 'F' ? (celsius * 9) / 5 + 32 : celsius
  return `${Math.round(temperature)}°${unit}`
}

export function formatCityTime(unixSeconds: number, timezoneOffsetSeconds: number): string {
  const localDate = new Date((unixSeconds + timezoneOffsetSeconds) * 1000)
  return `${String(localDate.getUTCHours()).padStart(2, '0')}:${String(localDate.getUTCMinutes()).padStart(2, '0')}`
}

export function formatDayDuration(sunrise: number, sunset: number): string {
  const minutes = Math.max(0, Math.round((sunset - sunrise) / 60))
  return `${Math.floor(minutes / 60)} год ${String(minutes % 60).padStart(2, '0')} хв`
}

export function degToCompass(degrees: number): string {
  const directions = ['Пн', 'Пн-Сх', 'Сх', 'Пд-Сх', 'Пд', 'Пд-Зх', 'Зх', 'Пн-Зх']
  return directions[Math.round((((degrees % 360) + 360) % 360) / 45) % 8]
}

export function groupForecastByDay(
  list: ForecastItemDTO[],
  timezoneOffsetSeconds: number,
): Map<string, ForecastItemDTO[]> {
  const days = new Map<string, ForecastItemDTO[]>()
  list.forEach((item) => {
    const date = new Date((item.dt + timezoneOffsetSeconds) * 1000)
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`
    days.set(key, [...(days.get(key) ?? []), item])
  })
  return days
}

export function weatherIconUrl(icon: string): string {
  return `https://openweathermap.org/img/wn/${icon}@2x.png`
}

export function formatDayLabel(date: string): string {
  return new Intl.DateTimeFormat('uk-UA', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(
    new Date(`${date}T12:00:00Z`),
  )
}
