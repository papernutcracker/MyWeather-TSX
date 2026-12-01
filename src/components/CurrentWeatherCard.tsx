import { Sunrise, Sunset } from 'lucide-react'
import type { CurrentWeatherDTO } from '../types/weather.types'
import { degToCompass, formatCityTime, formatDayDuration } from '../utils/weatherFormatters'
import { WeatherIcon } from './WeatherIcon'

interface CurrentWeatherCardProps {
  weather: CurrentWeatherDTO
}

export function CurrentWeatherCard({ weather }: CurrentWeatherCardProps) {
  const condition = weather.weather[0]
  if (!condition) return null

  return (
    <section className="current-card">
      <div className="current-card-top">
        <div>
          <p className="eyebrow">ЗАРАЗ У МІСТІ</p>
          <h1>{weather.name}<span>, {weather.sys.country}</span></h1>
          <p className="current-date">{new Intl.DateTimeFormat('uk-UA', {
            weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC',
          }).format(new Date((weather.dt + weather.timezone) * 1000))}</p>
        </div>
        <div className="current-temperature">
          <WeatherIcon icon={condition.icon} description={condition.description} />
          <div>
            <strong>{Math.round(weather.main.temp)}°</strong>
            <span>{condition.description}</span>
          </div>
        </div>
      </div>
      <div className="current-divider" />
      <div className="weather-highlights">
        <div><span>Відчувається</span><strong>{Math.round(weather.main.feels_like)}°</strong></div>
        <div><span>Вітер</span><strong>{degToCompass(weather.wind.deg)} {Math.round(weather.wind.speed)} м/с</strong></div>
        <div><span>Вологість</span><strong>{weather.main.humidity}%</strong></div>
        <div><span>Тиск</span><strong>{weather.main.pressure} гПа</strong></div>
      </div>
      <div className="sun-times">
        <div><Sunrise size={18} /><span>Схід сонця</span><strong>{formatCityTime(weather.sys.sunrise, weather.timezone)}</strong></div>
        <div><Sunset size={18} /><span>Захід сонця</span><strong>{formatCityTime(weather.sys.sunset, weather.timezone)}</strong></div>
        <div className="day-duration"><span>Тривалість дня</span><strong>{formatDayDuration(weather.sys.sunrise, weather.sys.sunset)}</strong></div>
      </div>
    </section>
  )
}
