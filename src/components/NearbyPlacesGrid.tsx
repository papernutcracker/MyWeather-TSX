import type { CurrentWeatherDTO } from '../types/weather.types'
import { WeatherIcon } from './WeatherIcon'

interface NearbyPlacesGridProps {
  places: CurrentWeatherDTO[]
  onSelect: (city: string) => void
}

export function NearbyPlacesGrid({ places, onSelect }: NearbyPlacesGridProps) {
  if (!places.length) return <p className="muted">Сусідні міста поки недоступні.</p>

  return (
    <div className="nearby-grid">
      {places.map((place) => {
        const condition = place.weather[0]
        return (
          <button className="nearby-card" key={place.id} onClick={() => onSelect(place.name)}>
            <span>{place.name}</span>
            {condition && <WeatherIcon icon={condition.icon} description={condition.description} />}
            <strong>{Math.round(place.main.temp)}°</strong>
          </button>
        )
      })}
    </div>
  )
}
