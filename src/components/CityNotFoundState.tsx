import { MapPinOff } from 'lucide-react'
import styles from './Feedback.module.css'

interface CityNotFoundStateProps {
  query: string
  onReset: () => void
}

export function CityNotFoundState({ query, onReset }: CityNotFoundStateProps) {
  return (
    <section className={`${styles.messageCard} ${styles.notFoundState}`}>
      <MapPinOff size={42} />
      <h1>Місто не знайдено</h1>
      <p>Не вдалося знайти «{query}». Перевірте назву або спробуйте інше місто.</p>
      <button className={styles.primaryButton} onClick={onReset}>Повернутися до Києва</button>
    </section>
  )
}
