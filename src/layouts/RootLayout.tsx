import { MapPin, CloudSun } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useSearchParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { getCurrentWeatherByCity, getCurrentWeatherByCoords } from '../api/weatherApi'
import { SearchCityForm } from '../components/SearchCityForm'
import type { CurrentWeatherDTO } from '../types/weather.types'

export interface WeatherOutletContext {
  city: string
  cityParam: string | null
  weather?: CurrentWeatherDTO
  isWeatherLoading: boolean
  weatherError: Error | null
  selectCity: (city: string) => void
  resetCity: () => void
}

const DEFAULT_CITY = 'Kyiv'

export function RootLayout() {
  const [searchParams, setSearchParams] = useSearchParams()
  const cityParam = searchParams.get('city')
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null)
  const geoStarted = useRef(false)
  const currentQuery = useQuery({
    queryKey: coords && !cityParam
      ? ['weather', 'coords', coords.lat, coords.lon]
      : ['weather', 'current', cityParam ?? DEFAULT_CITY],
    queryFn: () => coords && !cityParam
      ? getCurrentWeatherByCoords(coords.lat, coords.lon)
      : getCurrentWeatherByCity(cityParam ?? DEFAULT_CITY),
  })

  useEffect(() => {
    if (cityParam || geoStarted.current) return
    geoStarted.current = true
    if (!navigator.geolocation) {
      setSearchParams({ city: DEFAULT_CITY }, { replace: true })
      return
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords: position }) => setCoords({ lat: position.latitude, lon: position.longitude }),
      () => setSearchParams({ city: DEFAULT_CITY }, { replace: true }),
      { timeout: 8000, maximumAge: 300000 },
    )
  }, [cityParam, setSearchParams])

  useEffect(() => {
    if (!cityParam && currentQuery.data?.name) {
      setSearchParams({ city: currentQuery.data.name }, { replace: true })
    }
  }, [cityParam, currentQuery.data, setSearchParams])

  const selectCity = (city: string) => setSearchParams({ city }, { replace: false })
  const resetCity = () => setSearchParams({ city: DEFAULT_CITY }, { replace: false })
  const context: WeatherOutletContext = {
    city: currentQuery.data?.name ?? cityParam ?? DEFAULT_CITY,
    cityParam,
    weather: currentQuery.data,
    isWeatherLoading: currentQuery.isLoading || (!cityParam && !coords),
    weatherError: currentQuery.error,
    selectCity,
    resetCity,
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <NavLink className="brand" to="/" aria-label="My Weather — головна">
          <span className="brand-mark"><CloudSun size={24} /></span>
          <span>my<span>weather</span></span>
        </NavLink>
        <SearchCityForm city={context.city} onSearch={selectCity} />
        <nav className="main-nav" aria-label="Головна навігація">
          <NavLink to={cityParam ? `/?city=${encodeURIComponent(cityParam)}` : '/'} end>Сьогодні</NavLink>
          <NavLink to={cityParam ? `/forecast?city=${encodeURIComponent(cityParam)}` : '/forecast'}>Прогноз</NavLink>
        </nav>
        <span className="location-indicator"><MapPin size={15} /> Погода поруч</span>
      </header>
      <main className="page-content">
        <Outlet context={context} />
      </main>
      <footer className="site-footer">Дані прогнозу надані OpenWeatherMap</footer>
    </div>
  )
}
