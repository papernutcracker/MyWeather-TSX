import { zodResolver } from '@hookform/resolvers/zod'
import { Search } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

const searchSchema = z.object({
  city: z.string().trim().min(2, 'Введіть назву міста (мінімум 2 символи)').max(80),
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
    formState: { errors },
  } = useForm<SearchValues>({
    resolver: zodResolver(searchSchema),
    defaultValues: { city },
  })

  useEffect(() => reset({ city }), [city, reset])

  return (
    <form className="search-form" onSubmit={handleSubmit(({ city: value }) => onSearch(value.trim()))}>
      <label className="visually-hidden" htmlFor="city-search">Пошук міста</label>
      <Search size={19} aria-hidden="true" />
      <input id="city-search" placeholder="Знайти місто..." autoComplete="off" {...register('city')} />
      <button type="submit">Знайти</button>
      {errors.city && <span className="form-error">{errors.city.message}</span>}
    </form>
  )
}
