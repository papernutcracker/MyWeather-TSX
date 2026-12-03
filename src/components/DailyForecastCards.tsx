import type { ForecastItemDTO } from '../types/weather.types'
import { formatDayLabel, formatTemperature, type TemperatureUnit } from '../utils/weatherFormatters'
import styles from './WeatherDetails.module.css'
import { WeatherIcon } from './WeatherIcon'

interface DailyForecastCardsProps {
  days: Array<{ date: string; items: ForecastItemDTO[] }>
  selectedDate: string
  temperatureUnit: TemperatureUnit
  onSelect: (date: string) => void
}

export function DailyForecastCards({ days, selectedDate, temperatureUnit, onSelect }: DailyForecastCardsProps) {
  return (
    <div className={styles.dailyGrid}>
      {days.map(({ date, items }) => {
        const representative = items[Math.floor(items.length / 2)]
        const condition = representative?.weather[0]
        const high = Math.max(...items.map((item) => item.main.temp_max))
        const low = Math.min(...items.map((item) => item.main.temp_min))
        return (
          <button
            className={`${styles.dailyCard} ${selectedDate === date ? styles.selected : ''}`}
            key={date}
            onClick={() => onSelect(date)}
            aria-pressed={selectedDate === date}
          >
            <span>{formatDayLabel(date)}</span>
            {condition && <WeatherIcon icon={condition.icon} description={condition.description} className={styles.dailyWeatherIcon} />}
            <strong>{formatTemperature(high, temperatureUnit)} <span>{formatTemperature(low, temperatureUnit)}</span></strong>
          </button>
        )
      })}
    </div>
  )
}
