import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { ArrowRight, Clock3, MapPin, RefreshCw } from 'lucide-react'
import { Link, useOutletContext } from 'react-router'
import { getForecastByCity, getNearbyByCoords } from '../api/weatherApi'
import { CityNotFoundState } from '../components/CityNotFoundState'
import { CurrentWeatherCard } from '../components/CurrentWeatherCard'
import { HourlyForecastList } from '../components/HourlyForecastList'
import { NearbyPlacesGrid } from '../components/NearbyPlacesGrid'
import type { WeatherOutletContext } from '../layouts/RootLayout'
import { groupForecastByDay } from '../utils/weatherFormatters'

export function TodayPage() {
  const { city, cityParam, weather, isWeatherLoading, weatherError, selectCity, resetCity } =
    useOutletContext<WeatherOutletContext>()
  const forecastQuery = useQuery({
    queryKey: ['weather', 'forecast', city],
    queryFn: () => getForecastByCity(city),
    enabled: Boolean(weather),
  })
  const nearbyQuery = useQuery({
    queryKey: ['weather', 'nearby', weather?.coord.lat, weather?.coord.lon],
    queryFn: () => getNearbyByCoords(weather!.coord.lat, weather!.coord.lon),
    enabled: Boolean(weather),
  })

  if (isWeatherLoading) return <div className="message-card loading-card"><span className="loader" />Завантажуємо погоду...</div>
  if (axios.isAxiosError(weatherError) && weatherError.response?.status === 404 && cityParam) {
    return <CityNotFoundState query={cityParam} onReset={resetCity} />
  }
  if (weatherError) return <div className="message-card error-card">{weatherError.message}</div>
  if (!weather) return null

  const firstDay = forecastQuery.data
    ? [...groupForecastByDay(forecastQuery.data.list, forecastQuery.data.city.timezone).values()][0] ?? []
    : []
  const localNow = weather.dt + weather.timezone
  const remainingToday = firstDay.filter((item) => item.dt + weather.timezone >= localNow)

  return (
    <div className="dashboard">
      <div className="page-heading">
        <div><p className="eyebrow">ВАШ ЛОКАЛЬНИЙ ПРОГНОЗ</p><h1>Гарного дня!</h1></div>
        <span className="live-badge"><span /> Оновлюється наживо</span>
      </div>
      <CurrentWeatherCard weather={weather} />
      <div className="content-grid">
        <section className="panel hourly-panel">
          <div className="section-heading">
            <div><span className="section-icon"><Clock3 size={18} /></span><div><h2>Погодинний прогноз</h2><p>Погода до кінця дня</p></div></div>
            <span className="section-meta">Кожні 3 години</span>
          </div>
          {forecastQuery.isLoading ? <p className="muted">Завантажуємо прогноз...</p> :
            forecastQuery.error ? <p className="inline-error">{forecastQuery.error.message}</p> :
              <HourlyForecastList items={remainingToday} timezone={weather.timezone} />}
          <Link className="text-link" to={`/forecast?city=${encodeURIComponent(city)}`}>Детальний прогноз <ArrowRight size={16} /></Link>
        </section>
        <section className="panel nearby-panel">
          <div className="section-heading">
            <div><span className="section-icon"><MapPin size={18} /></span><div><h2>Поруч із вами</h2><p>Погода в сусідніх містах</p></div></div>
            <button className="icon-button" aria-label="Оновити сусідні міста" onClick={() => nearbyQuery.refetch()}><RefreshCw size={16} /></button>
          </div>
          {nearbyQuery.isLoading ? <p className="muted">Завантажуємо міста...</p> :
            nearbyQuery.error ? <p className="inline-error">{nearbyQuery.error.message}</p> :
              <NearbyPlacesGrid places={nearbyQuery.data ?? []} onSelect={selectCity} />}
        </section>
      </div>
    </div>
  )
}
