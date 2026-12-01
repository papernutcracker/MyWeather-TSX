import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <section className="message-card not-found-state">
      <h1>Сторінку не знайдено</h1>
      <p>Такої сторінки немає. Поверніться до прогнозу погоди.</p>
      <Link className="primary-button" to="/">На головну</Link>
    </section>
  )
}
