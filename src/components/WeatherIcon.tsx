import { weatherIconUrl } from '../utils/weatherFormatters'

interface WeatherIconProps {
  icon: string
  description: string
  className?: string
}

export function WeatherIcon({ icon, description, className = '' }: WeatherIconProps) {
  return <img className={`weather-icon ${className}`} src={weatherIconUrl(icon)} alt={description} />
}
