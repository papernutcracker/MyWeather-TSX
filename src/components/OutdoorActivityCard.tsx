import { Activity, Bike, Footprints } from 'lucide-react'
import { useState } from 'react'
import type { AirPollutionResponseDTO, CurrentWeatherDTO } from '../types/weather.types'
import styles from './OutdoorActivityCard.module.css'

interface OutdoorActivityCardProps {
  weather: CurrentWeatherDTO
  airQuality: AirPollutionResponseDTO | undefined
}

type ActivityType = 'running' | 'cycling' | 'walking'
type ActivityStatus = 'good' | 'caution' | 'avoid'

const activities = [
  { id: 'running', label: 'Біг', Icon: Activity },
  { id: 'cycling', label: 'Велосипед', Icon: Bike },
  { id: 'walking', label: 'Ходьба', Icon: Footprints },
] satisfies Array<{ id: ActivityType; label: string; Icon: typeof Activity }>

const thresholds: Record<ActivityType, {
  airCaution: number
  airAvoid: number
  coldCaution: number
  coldAvoid: number
  heatCaution: number
  heatAvoid: number
  windCaution: number
  windAvoid: number
}> = {
  running: {
    airCaution: 3, airAvoid: 4, coldCaution: 5, coldAvoid: -10,
    heatCaution: 25, heatAvoid: 32, windCaution: 8, windAvoid: 14,
  },
  cycling: {
    airCaution: 3, airAvoid: 4, coldCaution: 5, coldAvoid: -10,
    heatCaution: 27, heatAvoid: 32, windCaution: 7, windAvoid: 12,
  },
  walking: {
    airCaution: 4, airAvoid: 5, coldCaution: -5, coldAvoid: -15,
    heatCaution: 30, heatAvoid: 35, windCaution: 12, windAvoid: 18,
  },
}

const activityCopy: Record<ActivityType, {
  goodTitle: string
  cautionTitle: string
  avoidTitle: string
  goodSummary: string
  coldAvoid: string
  coldCaution: string
  heatAvoid: string
  heatCaution: string
  windAvoid: string
  windCaution: string
  precipitation: string
  airAvoid: (index: number) => string
  airCaution: string
}> = {
  running: {
    goodTitle: 'Погода підходить для бігу',
    cautionTitle: 'Бігайте з урахуванням умов',
    avoidTitle: 'Краще перенести біг',
    goodSummary: 'Умови загалом комфортні для пробіжки.',
    coldAvoid: 'Дуже холодно для бігу — краще перенести тренування або скоротити його.',
    coldCaution: 'На пробіжку вдягніться шарами та зробіть довшу розминку.',
    heatAvoid: 'Спекотно для інтенсивного бігу — перенесіть його на прохолодніший час.',
    heatCaution: 'Зменште темп і подбайте про воду.',
    windAvoid: 'Сильний зустрічний вітер може зробити біг надто важким.',
    windCaution: 'Відчутний вітер може збільшити навантаження під час бігу.',
    precipitation: 'Опади можуть зробити маршрут слизьким для бігу.',
    airAvoid: (index) => `Індекс повітря ${index}/5 — краще перенести інтенсивний біг у приміщення.`,
    airCaution: 'За помірної якості повітря чутливим людям варто зменшити інтенсивність бігу.',
  },
  cycling: {
    goodTitle: 'Погода підходить для велопоїздки',
    cautionTitle: 'Врахуйте умови для велосипеда',
    avoidTitle: 'Краще перенести велопоїздку',
    goodSummary: 'Умови загалом комфортні для поїздки на велосипеді.',
    coldAvoid: 'Дуже холодно для велопоїздки — краще перенести її або скоротити маршрут.',
    coldCaution: 'На велосипеді холод відчувається сильніше — вдягніть рукавички та вітрозахисний шар.',
    heatAvoid: 'Спекотно для тривалої велопоїздки — перенесіть її на прохолодніший час.',
    heatCaution: 'Зменште темп, візьміть воду та заплануйте зупинки.',
    windAvoid: 'Сильний вітер може ускладнити керування велосипедом.',
    windCaution: 'Вітер може впливати на рівновагу та ускладнювати їзду.',
    precipitation: 'Мокра або засніжена дорога може бути слизькою для велосипеда.',
    airAvoid: (index) => `Індекс повітря ${index}/5 — краще перенести інтенсивну велопоїздку.`,
    airCaution: 'За помірної якості повітря чутливим людям варто уникати інтенсивної їзди.',
  },
  walking: {
    goodTitle: 'Погода підходить для прогулянки',
    cautionTitle: 'Врахуйте умови для прогулянки',
    avoidTitle: 'Краще перенести прогулянку',
    goodSummary: 'Умови загалом комфортні для прогулянки.',
    coldAvoid: 'Дуже холодно для тривалого перебування надворі — скоротіть прогулянку.',
    coldCaution: 'Для тривалої прогулянки вдягніться тепліше та захистіть руки.',
    heatAvoid: 'Дуже спекотно для тривалої прогулянки — оберіть прохолодніший час.',
    heatCaution: 'Плануйте прогулянку на ранок або вечір і шукайте затінок.',
    windAvoid: 'Сильні пориви вітру можуть зробити прогулянку небезпечною.',
    windCaution: 'Вітер може зробити тривалу прогулянку некомфортною.',
    precipitation: 'Опади можуть зробити тротуари та стежки слизькими.',
    airAvoid: (index) => `Індекс повітря ${index}/5 — краще відкласти тривалу прогулянку.`,
    airCaution: 'За погіршеної якості повітря чутливим людям краще обмежити час надворі.',
  },
}

export function OutdoorActivityCard({ weather, airQuality }: OutdoorActivityCardProps) {
  const [activity, setActivity] = useState<ActivityType>('running')
  const temperature = weather.main.temp
  const windSpeed = weather.wind.speed
  const visibility = weather.visibility
  const airQualityIndex = airQuality?.list[0]?.main.aqi
  const activityThresholds = thresholds[activity]
  const copy = activityCopy[activity]
  const condition = weather.weather[0]
  const isThunderstorm = condition ? condition.id >= 200 && condition.id < 300 : false
  const hasPrecipitation = condition
    ? ['Rain', 'Drizzle', 'Snow'].includes(condition.main)
    : false
  const warnings: string[] = []

  if (isThunderstorm) warnings.push('Гроза: не варто займатися активністю надворі.')
  if (airQualityIndex !== undefined && airQualityIndex >= activityThresholds.airAvoid) {
    warnings.push(copy.airAvoid(airQualityIndex))
  } else if (airQualityIndex !== undefined && airQualityIndex >= activityThresholds.airCaution) {
    warnings.push(copy.airCaution)
  }
  if (temperature <= activityThresholds.coldAvoid) {
    warnings.push(copy.coldAvoid)
  } else if (temperature < activityThresholds.coldCaution) {
    warnings.push(copy.coldCaution)
  }
  if (temperature >= activityThresholds.heatAvoid) {
    warnings.push(copy.heatAvoid)
  } else if (temperature >= activityThresholds.heatCaution) {
    warnings.push(copy.heatCaution)
  }
  if (windSpeed >= activityThresholds.windAvoid) {
    warnings.push(copy.windAvoid)
  } else if (windSpeed >= activityThresholds.windCaution) {
    warnings.push(copy.windCaution)
  }
  if (hasPrecipitation) warnings.push(copy.precipitation)
  if (visibility !== undefined && visibility < 1000) {
    warnings.push(activity === 'cycling'
      ? 'Обмежена видимість — використовуйте фари та світловідбивні елементи.'
      : 'Обмежена видимість — подбайте про помітний одяг або світловідбивні елементи.')
  }

  const shouldAvoid = isThunderstorm
    || (airQualityIndex !== undefined && airQualityIndex >= activityThresholds.airAvoid)
    || temperature <= activityThresholds.coldAvoid
    || temperature >= activityThresholds.heatAvoid
    || windSpeed >= activityThresholds.windAvoid
  const status: ActivityStatus = shouldAvoid ? 'avoid' : warnings.length > 0 ? 'caution' : 'good'
  const title = status === 'avoid'
    ? copy.avoidTitle
    : status === 'caution'
      ? copy.cautionTitle
      : copy.goodTitle

  return (
    <section className={styles.card} aria-labelledby="outdoor-activity-title">
      <div className={styles.heading}>
        <span className={styles.icon}><Activity size={18} aria-hidden="true" /></span>
        <div>
          <h2 id="outdoor-activity-title">Погода для активностей</h2>
          <p>Орієнтовна оцінка для занять надворі</p>
        </div>
      </div>

      <div className={styles.activityOptions} role="group" aria-label="Вид активності">
        {activities.map(({ id, label, Icon }) => (
          <button
            className={`${styles.activityButton} ${activity === id ? styles.activitySelected : ''}`}
            key={id}
            type="button"
            aria-pressed={activity === id}
            onClick={() => setActivity(id)}
          >
            <Icon size={16} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      <div className={`${styles.recommendation} ${styles[status]}`}>
        <strong>{title}</strong>
        {warnings.length > 0 ? (
          <ul>
            {warnings.map((warning) => <li key={warning}>{warning}</li>)}
          </ul>
        ) : (
          <p>
            {airQualityIndex === undefined
              ? `${copy.goodSummary} Дані про якість повітря поки недоступні.`
              : copy.goodSummary}
          </p>
        )}
      </div>
    </section>
  )
}
