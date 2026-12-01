import type { ForecastItemDTO } from '../types/weather.types'
import { formatCityTime } from '../utils/weatherFormatters'
import { WeatherIcon } from './WeatherIcon'

interface HourlyForecastListProps {
  items: ForecastItemDTO[]
  timezone: number
}

export function HourlyForecastList({ items, timezone }: HourlyForecastListProps) {
  if (!items.length) return <p className="muted">Немає погодинного прогнозу.</p>

  return (
    <div className="hourly-list">
      {items.map((item) => {
        const condition = item.weather[0]
        if (!condition) return null
        return (
          <article className="hourly-item" key={item.dt}>
            <span>{formatCityTime(item.dt, timezone)}</span>
            <WeatherIcon icon={condition.icon} description={condition.description} />
            <strong>{Math.round(item.main.temp)}°</strong>
            <small>{condition.description}</small>
          </article>
        )
      })}
    </div>
  )
}
