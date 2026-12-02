import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { ArrowRight, Clock3, MapPin, RefreshCw } from 'lucide-react'
import { Link, useOutletContext } from 'react-router'
import { getAirPollutionByCoords, getForecastByCity, getNearbyByCoords } from '../api/weatherApi'
import { AirQualityCard } from '../components/AirQualityCard'
import { CityNotFoundState } from '../components/CityNotFoundState'
import { CurrentWeatherCard } from '../components/CurrentWeatherCard'
import { HourlyForecastList } from '../components/HourlyForecastList'
import { NearbyPlacesGrid } from '../components/NearbyPlacesGrid'
import { OutdoorActivityCard } from '../components/OutdoorActivityCard'
import type { WeatherOutletContext } from '../layouts/RootLayout'
import { groupForecastByDay } from '../utils/weatherFormatters'
import feedbackStyles from '../components/Feedback.module.css'
import styles from './WeatherPages.module.css'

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
  const airQualityQuery = useQuery({
    queryKey: ['air-quality', weather?.coord.lat, weather?.coord.lon],
    queryFn: () => getAirPollutionByCoords(weather!.coord.lat, weather!.coord.lon),
    enabled: Boolean(weather),
  })

  if (isWeatherLoading) return <div className={`${feedbackStyles.messageCard} ${feedbackStyles.loadingCard}`}><span className={feedbackStyles.loader} />Завантажуємо погоду...</div>
  if (axios.isAxiosError(weatherError) && weatherError.response?.status === 404 && cityParam) {
    return <CityNotFoundState query={cityParam} onReset={resetCity} />
  }
  if (weatherError) return <div className={`${feedbackStyles.messageCard} ${feedbackStyles.errorCard}`}>{weatherError.message}</div>
  if (!weather) return null

  const firstDay = forecastQuery.data
    ? [...groupForecastByDay(forecastQuery.data.list, forecastQuery.data.city.timezone).values()][0] ?? []
    : []
  const localNow = weather.dt + weather.timezone
  const remainingToday = firstDay.filter((item) => item.dt + weather.timezone >= localNow)

  return (
    <div className={styles.dashboard}>
      <div className={styles.pageHeading}>
        <div><p className={styles.eyebrow}>ВАШ ЛОКАЛЬНИЙ ПРОГНОЗ</p><h1>Гарного дня!</h1></div>
        <span className={styles.liveBadge}><span className={styles.liveDot} /> Оновлюється наживо</span>
      </div>
      <CurrentWeatherCard weather={weather} />
      <AirQualityCard
        data={airQualityQuery.data}
        isLoading={airQualityQuery.isLoading}
        error={airQualityQuery.error}
      />
      <OutdoorActivityCard weather={weather} airQuality={airQualityQuery.data} />
      <div className={styles.contentGrid}>
        <section className={styles.panel}>
          <div className={styles.sectionHeading}>
            <div className={styles.sectionTitle}><span className={styles.sectionIcon}><Clock3 size={18} /></span><div><h2>Погодинний прогноз</h2><p>Погода до кінця дня</p></div></div>
            <span className={styles.sectionMeta}>Кожні 3 години</span>
          </div>
          {forecastQuery.isLoading ? <p className={styles.muted}>Завантажуємо прогноз...</p> :
            forecastQuery.error ? <p className={styles.inlineError}>{forecastQuery.error.message}</p> :
              <HourlyForecastList items={remainingToday} timezone={weather.timezone} />}
          <Link className={styles.textLink} to={`/forecast?city=${encodeURIComponent(city)}`}>Детальний прогноз <ArrowRight size={16} /></Link>
        </section>
        <section className={styles.panel}>
          <div className={styles.sectionHeading}>
            <div className={styles.sectionTitle}><span className={styles.sectionIcon}><MapPin size={18} /></span><div><h2>Поруч із вами</h2><p>Погода в сусідніх містах</p></div></div>
            <button className={styles.iconButton} aria-label="Оновити сусідні міста" onClick={() => nearbyQuery.refetch()}><RefreshCw size={16} /></button>
          </div>
          {nearbyQuery.isLoading ? <p className={styles.muted}>Завантажуємо міста...</p> :
            nearbyQuery.error ? <p className={styles.inlineError}>{nearbyQuery.error.message}</p> :
              <NearbyPlacesGrid places={nearbyQuery.data ?? []} onSelect={selectCity} />}
        </section>
      </div>
    </div>
  )
}
