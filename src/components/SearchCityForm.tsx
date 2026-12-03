import { zodResolver } from '@hookform/resolvers/zod'
import { Search } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import styles from './SearchCityForm.module.css'

const searchSchema = z.object({
  city: z.string()
    .trim()
    .min(2, 'Введіть назву міста (мінімум 2 символи)')
    .max(80, 'Назва міста має містити не більше 80 символів'),
})

type SearchValues = z.infer<typeof searchSchema>

interface SearchCityFormProps {
  city: string
  onSearch: (city: string) => void
}

export function SearchCityForm({ city, onSearch }: SearchCityFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SearchValues>({
    resolver: zodResolver(searchSchema),
    defaultValues: { city },
  })

  useEffect(() => reset({ city }), [city, reset])

  return (
    <form className={styles.searchForm} onSubmit={handleSubmit(async ({ city: value }) => onSearch(value.trim()))}>
      <label className={styles.visuallyHidden} htmlFor="city-search">Пошук міста</label>
      <Search size={19} aria-hidden="true" />
      <input id="city-search" placeholder="Знайти місто..." autoComplete="off" {...register('city')} />
      <button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Шукаємо…' : 'Знайти'}</button>
      {errors.city && <span className={styles.formError}>{errors.city.message}</span>}
    </form>
  )
}
