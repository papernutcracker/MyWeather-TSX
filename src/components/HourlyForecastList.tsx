import type { ForecastItemDTO } from '../types/weather.types'
import { formatCityTime, formatTemperature, type TemperatureUnit } from '../utils/weatherFormatters'
import pageStyles from '../pages/WeatherPages.module.css'
import styles from './WeatherDetails.module.css'
import { WeatherIcon } from './WeatherIcon'

interface HourlyForecastListProps {
  items: ForecastItemDTO[]
  timezone: number
  temperatureUnit: TemperatureUnit
  variant?: 'forecast'
}

export function HourlyForecastList({ items, timezone, temperatureUnit, variant }: HourlyForecastListProps) {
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
            <strong>{formatTemperature(item.main.temp, temperatureUnit)}</strong>
            <small>{condition.description}</small>
          </article>
        )
      })}
    </div>
  )
}
