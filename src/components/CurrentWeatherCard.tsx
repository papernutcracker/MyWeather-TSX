import { Sunrise, Sunset } from 'lucide-react'
import type { CurrentWeatherDTO } from '../types/weather.types'
import { degToCompass, formatCityTime, formatDayDuration, formatTemperature, type TemperatureUnit } from '../utils/weatherFormatters'
import pageStyles from '../pages/WeatherPages.module.css'
import detailsStyles from './WeatherDetails.module.css'
import styles from './CurrentWeatherCard.module.css'
import { WeatherIcon } from './WeatherIcon'

interface CurrentWeatherCardProps {
  weather: CurrentWeatherDTO
  temperatureUnit: TemperatureUnit
}

export function CurrentWeatherCard({ weather, temperatureUnit }: CurrentWeatherCardProps) {
  const condition = weather.weather[0]
  if (!condition) return null

  return (
    <section className={styles.currentCard}>
      <div className={styles.currentCardTop}>
        <div>
          <p className={`${pageStyles.eyebrow} ${styles.eyebrow}`}>ЗАРАЗ У МІСТІ</p>
          <h1>{weather.name}<span>, {weather.sys.country}</span></h1>
          <p className={styles.currentDate}>{new Intl.DateTimeFormat('uk-UA', {
            weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC',
          }).format(new Date((weather.dt + weather.timezone) * 1000))}</p>
        </div>
        <div className={styles.currentTemperature}>
          <WeatherIcon icon={condition.icon} description={condition.description} className={detailsStyles.currentWeatherIcon} />
          <div>
            <strong>{formatTemperature(weather.main.temp, temperatureUnit)}</strong>
            <span>{condition.description}</span>
          </div>
        </div>
      </div>
      <div className={styles.currentDivider} />
      <div className={styles.weatherHighlights}>
        <div><span>Відчувається</span><strong>{formatTemperature(weather.main.feels_like, temperatureUnit)}</strong></div>
        <div><span>Вітер</span><strong>{degToCompass(weather.wind.deg)} {Math.round(weather.wind.speed)} м/с</strong></div>
        <div><span>Вологість</span><strong>{weather.main.humidity}%</strong></div>
        <div><span>Тиск</span><strong>{weather.main.pressure} гПа</strong></div>
        <div>
          <span>Видимість</span>
          <strong>
            {weather.visibility === undefined
              ? '—'
              : weather.visibility >= 10000
                ? '≥10 км'
                : `${(weather.visibility / 1000).toFixed(1)} км`}
          </strong>
        </div>
      </div>
      <div className={styles.sunTimes}>
        <div><Sunrise size={18} /><span>Схід сонця</span><strong>{formatCityTime(weather.sys.sunrise, weather.timezone)}</strong></div>
        <div><Sunset size={18} /><span>Захід сонця</span><strong>{formatCityTime(weather.sys.sunset, weather.timezone)}</strong></div>
        <div className={styles.dayDuration}><span>Тривалість дня</span><strong>{formatDayDuration(weather.sys.sunrise, weather.sys.sunset)}</strong></div>
      </div>
    </section>
  )
}
