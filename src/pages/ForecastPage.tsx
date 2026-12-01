import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { useMemo, useState } from 'react'
import { Link, useOutletContext } from 'react-router'
import { getForecastByCity } from '../api/weatherApi'
import { CityNotFoundState } from '../components/CityNotFoundState'
import { DailyForecastCards } from '../components/DailyForecastCards'
import { HourlyForecastList } from '../components/HourlyForecastList'
import type { WeatherOutletContext } from '../layouts/RootLayout'
import { groupForecastByDay } from '../utils/weatherFormatters'

export function ForecastPage() {
  const { city, cityParam, weather, isWeatherLoading, weatherError, resetCity } =
    useOutletContext<WeatherOutletContext>()
  const forecastQuery = useQuery({
    queryKey: ['weather', 'forecast', city],
    queryFn: () => getForecastByCity(city),
    enabled: Boolean(city),
  })
  const days = useMemo(() => forecastQuery.data
    ? [...groupForecastByDay(forecastQuery.data.list, forecastQuery.data.city.timezone).entries()]
      .slice(0, 5)
      .map(([date, items]) => ({ date, items }))
    : [], [forecastQuery.data])
  const [selectedDate, setSelectedDate] = useState('')

  const activeDate = days.some((day) => day.date === selectedDate) ? selectedDate : days[0]?.date ?? ''

  if (isWeatherLoading && forecastQuery.isLoading) return <div className="message-card loading-card"><span className="loader" />Завантажуємо прогноз...</div>
  if ((axios.isAxiosError(weatherError) && weatherError.response?.status === 404 ||
    axios.isAxiosError(forecastQuery.error) && forecastQuery.error.response?.status === 404) && cityParam) {
    return <CityNotFoundState query={cityParam} onReset={resetCity} />
  }
  if (forecastQuery.error) return <div className="message-card error-card">{forecastQuery.error.message}</div>

  const selectedItems = days.find((day) => day.date === activeDate)?.items ?? []

  return (
    <div className="forecast-page">
      <div className="page-heading">
        <div><p className="eyebrow">ПЛАНУЙТЕ СВІЙ ТИЖДЕНЬ</p><h1>Прогноз погоди</h1></div>
        <p className="forecast-city">{weather?.name ?? city}</p>
      </div>
      <section className="panel daily-panel">
        <div className="section-heading">
          <div><div><h2>Наступні 5 днів</h2><p>Оберіть день, щоб побачити прогноз по годинах</p></div></div>
        </div>
        {forecastQuery.isLoading ? <p className="muted">Завантажуємо прогноз...</p> :
          <DailyForecastCards days={days} selectedDate={activeDate} onSelect={setSelectedDate} />}
      </section>
      <section className="panel forecast-hourly-panel">
        <div className="section-heading"><div><div><h2>Погодинний прогноз</h2><p>{activeDate ? new Intl.DateTimeFormat('uk-UA', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${activeDate}T12:00:00Z`)) : 'Оберіть день'}</p></div></div></div>
        <HourlyForecastList items={selectedItems} timezone={forecastQuery.data?.city.timezone ?? weather?.timezone ?? 0} />
      </section>
      <Link className="text-link back-to-today" to={`/?city=${encodeURIComponent(city)}`}>Повернутися до сьогодні</Link>
    </div>
  )
}
