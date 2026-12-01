import type { ForecastItemDTO } from '../types/weather.types'
import { formatCityTime } from '../utils/weatherFormatters'
import pageStyles from '../pages/WeatherPages.module.css'
import styles from './WeatherDetails.module.css'
import { WeatherIcon } from './WeatherIcon'

interface HourlyForecastListProps {
  items: ForecastItemDTO[]
  timezone: number
  variant?: 'forecast'
}

export function HourlyForecastList({ items, timezone, variant }: HourlyForecastListProps) {
  if (!items.length) return <p className={pageStyles.muted}>Немає погодинного прогнозу.</p>

  return (
    <div className={`${styles.hourlyList} ${variant === 'forecast' ? styles.forecastHourlyList : ''}`}>
      {items.map((item) => {
        const condition = item.weather[0]
        if (!condition) return null
        return (
          <article className={`${styles.hourlyItem} ${variant === 'forecast' ? styles.forecastHourlyItem : ''}`} key={item.dt}>
            <span>{formatCityTime(item.dt, timezone)}</span>
            <WeatherIcon icon={condition.icon} description={condition.description} className={styles.hourlyWeatherIcon} />
            <strong>{Math.round(item.main.temp)}°</strong>
            <small>{condition.description}</small>
          </article>
        )
      })}
    </div>
  )
}
