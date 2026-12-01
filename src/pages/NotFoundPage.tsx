import { Link } from 'react-router'
import styles from '../components/Feedback.module.css'

export function NotFoundPage() {
  return (
    <section className={`${styles.messageCard} ${styles.notFoundState}`}>
      <h1>Сторінку не знайдено</h1>
      <p>Такої сторінки немає. Поверніться до прогнозу погоди.</p>
      <Link className={styles.primaryButton} to="/">На головну</Link>
    </section>
  )
}
