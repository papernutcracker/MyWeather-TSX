import { Wind } from 'lucide-react'
import type { AirPollutionResponseDTO } from '../types/weather.types'
import styles from './AirQualityCard.module.css'

interface AirQualityCardProps {
  data: AirPollutionResponseDTO | undefined
  isLoading: boolean
  error: Error | null
}

const aqiLevels = [
  { value: 1, label: 'Добре', className: styles.aqiGood, summary: 'Якість повітря добра.' },
  { value: 2, label: 'Задовільно', className: styles.aqiFair, summary: 'Якість повітря прийнятна для більшості людей.' },
  { value: 3, label: 'Помірно', className: styles.aqiModerate, summary: 'Чутливим людям варто стежити за самопочуттям надворі.' },
  { value: 4, label: 'Погано', className: styles.aqiPoor, summary: 'За можливості скоротіть тривале перебування надворі.' },
  { value: 5, label: 'Дуже погано', className: styles.aqiVeryPoor, summary: 'Рекомендується обмежити перебування надворі.' },
]

const pollutants = [
  { key: 'pm2_5', label: 'PM2.5' },
  { key: 'pm10', label: 'PM10' },
  { key: 'o3', label: 'Озон (O₃)' },
  { key: 'no2', label: 'Діоксид азоту (NO₂)' },
] as const

export function AirQualityCard({ data, isLoading, error }: AirQualityCardProps) {
  const current = data?.list[0]
  const level = aqiLevels.find(({ value }) => value === current?.main.aqi)

  return (
    <section className={styles.card} aria-labelledby="air-quality-title">
      <div className={styles.heading}>
        <div className={styles.title}>
          <span className={styles.icon}><Wind size={18} aria-hidden="true" /></span>
          <div>
            <h2 id="air-quality-title">Якість повітря</h2>
            <p>Поточний індекс і основні забруднювачі</p>
          </div>
        </div>
        {current && (
          <span className={`${styles.aqiBadge} ${level?.className ?? ''}`}>
            AQI {current.main.aqi}/5 · {level?.label ?? 'Невідомо'}
          </span>
        )}
      </div>

      {isLoading && <p className={styles.state}>Завантажуємо дані про повітря...</p>}
      {!isLoading && error && <p className={`${styles.state} ${styles.error}`}>{error.message}</p>}
      {!isLoading && !error && !current && <p className={styles.state}>Дані про якість повітря недоступні.</p>}
      {!isLoading && !error && current && (
        <p className={styles.summary}>
          {level?.summary ?? 'Оцінка якості повітря недоступна.'}
          {' '}Концентрація забруднювачів вимірюється в мкг/м³.
        </p>
      )}
      <dl className={styles.pollutantGrid}>
        {!isLoading && !error && current && pollutants.map(({ key, label }) => (
          <div className={styles.pollutant} key={key}>
            <dt>{label}</dt>
            <dd>{current.components[key].toFixed(1)} <span>мкг/м³</span></dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
