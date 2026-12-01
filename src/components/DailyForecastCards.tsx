import type { ForecastItemDTO } from '../types/weather.types'
import { formatDayLabel } from '../utils/weatherFormatters'
import { WeatherIcon } from './WeatherIcon'

interface DailyForecastCardsProps {
  days: Array<{ date: string; items: ForecastItemDTO[] }>
  selectedDate: string
  onSelect: (date: string) => void
}

export function DailyForecastCards({ days, selectedDate, onSelect }: DailyForecastCardsProps) {
  return (
    <div className="daily-grid">
      {days.map(({ date, items }) => {
        const representative = items[Math.floor(items.length / 2)]
        const condition = representative?.weather[0]
        const high = Math.max(...items.map((item) => item.main.temp_max))
        const low = Math.min(...items.map((item) => item.main.temp_min))
        return (
          <button
            className={`daily-card ${selectedDate === date ? 'selected' : ''}`}
            key={date}
            onClick={() => onSelect(date)}
            aria-pressed={selectedDate === date}
          >
            <span>{formatDayLabel(date)}</span>
            {condition && <WeatherIcon icon={condition.icon} description={condition.description} />}
            <strong>{Math.round(high)}° <span>{Math.round(low)}°</span></strong>
          </button>
        )
      })}
    </div>
  )
}
