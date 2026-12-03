import type { CurrentWeatherDTO } from '../types/weather.types'
import { formatTemperature, type TemperatureUnit } from '../utils/weatherFormatters'
import pageStyles from '../pages/WeatherPages.module.css'
import styles from './WeatherDetails.module.css'
import { WeatherIcon } from './WeatherIcon'

export type NearbyPlacesSort = 'name' | 'warmest'

interface NearbyPlacesGridProps {
  places: CurrentWeatherDTO[]
  sortBy: NearbyPlacesSort
  temperatureUnit: TemperatureUnit
  onSortChange: (sortBy: NearbyPlacesSort) => void
  onSelect: (city: string) => void
}

export function NearbyPlacesGrid({ places, sortBy, temperatureUnit, onSortChange, onSelect }: NearbyPlacesGridProps) {
  if (!places.length) return <p className={pageStyles.muted}>Сусідні міста поки недоступні.</p>

  const sortedPlaces = [...places].sort((first, second) => sortBy === 'warmest'
    ? second.main.temp - first.main.temp
    : first.name.localeCompare(second.name, 'uk'))

  return (
    <>
      <label className={styles.nearbySort}>
        Сортувати
        <select
          aria-label="Сортувати сусідні міста"
          value={sortBy}
          onChange={(event) => onSortChange(event.currentTarget.value === 'warmest' ? 'warmest' : 'name')}
        >
          <option value="name">За назвою</option>
          <option value="warmest">За температурою</option>
        </select>
      </label>
      <div className={styles.nearbyGrid}>
        {sortedPlaces.map((place) => {
          const condition = place.weather[0]
          return (
            <button className={styles.nearbyCard} key={place.id} onClick={() => onSelect(place.name)}>
              <span>{place.name}</span>
              {condition && <WeatherIcon icon={condition.icon} description={condition.description} className={styles.nearbyWeatherIcon} />}
              <strong>{formatTemperature(place.main.temp, temperatureUnit)}</strong>
            </button>
          )
        })}
      </div>
    </>
  )
}
