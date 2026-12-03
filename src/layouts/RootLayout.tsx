import { MapPin, CloudSun } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useSearchParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { getCurrentWeatherByCity, getCurrentWeatherByCoords } from '../api/weatherApi'
import { SearchCityForm } from '../components/SearchCityForm'
import type { CurrentWeatherDTO } from '../types/weather.types'
import type { TemperatureUnit } from '../utils/weatherFormatters'
import styles from './RootLayout.module.css'

export interface WeatherOutletContext {
  city: string
  cityParam: string | null
  temperatureUnit: TemperatureUnit
  weather?: CurrentWeatherDTO
  isWeatherLoading: boolean
  weatherError: Error | null
  setTemperatureUnit: (unit: TemperatureUnit) => void
  selectCity: (city: string) => void
  resetCity: () => void
}

const DEFAULT_CITY = 'Kyiv'

export function RootLayout() {
  const [searchParams, setSearchParams] = useSearchParams()
  const cityParam = searchParams.get('city')
  const geolocationAvailable = typeof navigator !== 'undefined' && Boolean(navigator.geolocation)
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null)
  const [locationFallbackReady, setLocationFallbackReady] = useState(!geolocationAvailable)
  const [citySelected, setCitySelected] = useState(false)
  const [temperatureUnit, setTemperatureUnit] = useState<TemperatureUnit>('C')
  const geoStarted = useRef(false)
  const useCoordinates = Boolean(coords && (!citySelected || !cityParam))
  const currentQuery = useQuery({
    queryKey: useCoordinates && coords
      ? ['weather', 'coords', coords.lat, coords.lon]
      : ['weather', 'current', cityParam ?? DEFAULT_CITY],
    queryFn: () => useCoordinates && coords
      ? getCurrentWeatherByCoords(coords.lat, coords.lon)
      : getCurrentWeatherByCity(cityParam ?? DEFAULT_CITY),
    enabled: Boolean(cityParam || coords || locationFallbackReady),
  })

  useEffect(() => {
    if (cityParam || geoStarted.current) return
    geoStarted.current = true
    if (!geolocationAvailable) return
    navigator.geolocation.getCurrentPosition(
      ({ coords: position }) => setCoords({ lat: position.latitude, lon: position.longitude }),
      () => setLocationFallbackReady(true),
      { timeout: 8000, maximumAge: 300000 },
    )
  }, [cityParam, geolocationAvailable])

  useEffect(() => {
    if (!cityParam && coords && currentQuery.data?.name) {
      setSearchParams({ city: currentQuery.data.name }, { replace: true })
    }
  }, [cityParam, coords, currentQuery.data, setSearchParams])

  const selectCity = (city: string) => {
    setCitySelected(true)
    setSearchParams({ city }, { replace: false })
  }
  const resetCity = () => {
    setCitySelected(true)
    setSearchParams({ city: DEFAULT_CITY }, { replace: false })
  }
  const context: WeatherOutletContext = {
    city: currentQuery.data?.name ?? cityParam ?? DEFAULT_CITY,
    cityParam,
    temperatureUnit,
    weather: currentQuery.data,
    isWeatherLoading: currentQuery.isLoading || (!cityParam && !coords && !locationFallbackReady),
    weatherError: currentQuery.error,
    setTemperatureUnit,
    selectCity,
    resetCity,
  }

  return (
    <div className={styles.appShell}>
      <header className={styles.siteHeader}>
        <NavLink className={styles.brand} to="/" aria-label="My Weather — головна">
          <span className={styles.brandMark}><CloudSun size={24} /></span>
          <span className={styles.brandText}>my<span>weather</span></span>
        </NavLink>
        <SearchCityForm city={context.city} onSearch={selectCity} />
        <div className={styles.temperatureToggle} role="group" aria-label="Одиниці температури">
          <button type="button" aria-pressed={temperatureUnit === 'C'} onClick={() => setTemperatureUnit('C')}>°C</button>
          <button type="button" aria-pressed={temperatureUnit === 'F'} onClick={() => setTemperatureUnit('F')}>°F</button>
        </div>
        <nav className={styles.mainNav} aria-label="Головна навігація">
          <NavLink
            to={cityParam ? `/?city=${encodeURIComponent(cityParam)}` : '/'}
            end
            className={({ isActive }) => isActive ? styles.active : undefined}
          >
            Сьогодні
          </NavLink>
          <NavLink
            to={cityParam ? `/forecast?city=${encodeURIComponent(cityParam)}` : '/forecast'}
            className={({ isActive }) => isActive ? styles.active : undefined}
          >
            Прогноз
          </NavLink>
        </nav>
        <span className={styles.locationIndicator}><MapPin size={15} /> Погода поруч</span>
      </header>
      <main className={styles.pageContent}>
        <Outlet context={context} />
      </main>
      <footer className={styles.siteFooter}>Дані прогнозу надані OpenWeatherMap</footer>
    </div>
  )
}
