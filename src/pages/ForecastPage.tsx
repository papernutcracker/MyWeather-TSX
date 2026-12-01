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
import feedbackStyles from '../components/Feedback.module.css'
import detailsStyles from '../components/WeatherDetails.module.css'
import styles from './WeatherPages.module.css'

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

  if (isWeatherLoading && forecastQuery.isLoading) return <div className={`${feedbackStyles.messageCard} ${feedbackStyles.loadingCard}`}><span className={feedbackStyles.loader} />Завантажуємо прогноз...</div>
  if ((axios.isAxiosError(weatherError) && weatherError.response?.status === 404 ||
    axios.isAxiosError(forecastQuery.error) && forecastQuery.error.response?.status === 404) && cityParam) {
    return <CityNotFoundState query={cityParam} onReset={resetCity} />
  }
  if (forecastQuery.error) return <div className={`${feedbackStyles.messageCard} ${feedbackStyles.errorCard}`}>{forecastQuery.error.message}</div>

  const selectedItems = days.find((day) => day.date === activeDate)?.items ?? []

  return (
    <div className={styles.forecastPage}>
      <div className={styles.pageHeading}>
        <div><p className={styles.eyebrow}>ПЛАНУЙТЕ СВІЙ ТИЖДЕНЬ</p><h1>Прогноз погоди</h1></div>
        <p className={styles.forecastCity}>{weather?.name ?? city}</p>
      </div>
      <section className={`${styles.panel} ${detailsStyles.dailyPanel}`}>
        <div className={styles.sectionHeading}>
          <div className={styles.sectionTitle}><div><h2>Наступні 5 днів</h2><p>Оберіть день, щоб побачити прогноз по годинах</p></div></div>
        </div>
        {forecastQuery.isLoading ? <p className={styles.muted}>Завантажуємо прогноз...</p> :
          <DailyForecastCards days={days} selectedDate={activeDate} onSelect={setSelectedDate} />}
      </section>
      <section className={styles.panel}>
        <div className={styles.sectionHeading}>
          <div className={styles.sectionTitle}><div><h2>Погодинний прогноз</h2><p>{activeDate ? new Intl.DateTimeFormat('uk-UA', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${activeDate}T12:00:00Z`)) : 'Оберіть день'}</p></div></div>
        </div>
        <HourlyForecastList items={selectedItems} timezone={forecastQuery.data?.city.timezone ?? weather?.timezone ?? 0} variant="forecast" />
      </section>
      <Link className={`${styles.textLink} ${styles.backToToday}`} to={`/?city=${encodeURIComponent(city)}`}>Повернутися до сьогодні</Link>
    </div>
  )
}
