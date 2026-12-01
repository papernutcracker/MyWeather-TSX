import type { CurrentWeatherDTO } from '../types/weather.types'
import pageStyles from '../pages/WeatherPages.module.css'
import styles from './WeatherDetails.module.css'
import { WeatherIcon } from './WeatherIcon'

interface NearbyPlacesGridProps {
  places: CurrentWeatherDTO[]
  onSelect: (city: string) => void
}

export function NearbyPlacesGrid({ places, onSelect }: NearbyPlacesGridProps) {
  if (!places.length) return <p className={pageStyles.muted}>Сусідні міста поки недоступні.</p>

  return (
    <div className={styles.nearbyGrid}>
      {places.map((place) => {
        const condition = place.weather[0]
        return (
          <button className={styles.nearbyCard} key={place.id} onClick={() => onSelect(place.name)}>
            <span>{place.name}</span>
            {condition && <WeatherIcon icon={condition.icon} description={condition.description} className={styles.nearbyWeatherIcon} />}
            <strong>{Math.round(place.main.temp)}°</strong>
          </button>
        )
      })}
    </div>
  )
}
