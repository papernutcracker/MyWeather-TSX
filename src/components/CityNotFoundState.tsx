import { MapPinOff } from 'lucide-react'

interface CityNotFoundStateProps {
  query: string
  onReset: () => void
}

export function CityNotFoundState({ query, onReset }: CityNotFoundStateProps) {
  return (
    <section className="message-card not-found-state">
      <MapPinOff size={42} />
      <h1>Місто не знайдено</h1>
      <p>Не вдалося знайти «{query}». Перевірте назву або спробуйте інше місто.</p>
      <button className="primary-button" onClick={onReset}>Повернутися до Києва</button>
    </section>
  )
}
