import { weatherIconUrl } from '../utils/weatherFormatters'
import styles from './WeatherDetails.module.css'

interface WeatherIconProps {
  icon: string
  description: string
  className?: string
}

export function WeatherIcon({ icon, description, className = '' }: WeatherIconProps) {
  return <img className={[styles.weatherIcon, className].filter(Boolean).join(' ')} src={weatherIconUrl(icon)} alt={description} />
}
