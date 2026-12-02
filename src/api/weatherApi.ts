import axios from 'axios'
import type {
  CurrentWeatherDTO,
  ForecastResponseDTO,
  NearbyResponseDTO,
  AirPollutionResponseDTO,
} from '../types/weather.types'

const API_KEY = import.meta.env.VITE_OWM_API_KEY

interface OpenWeatherErrorDTO {
  cod?: string | number
  message?: string
}

export const weatherClient = axios.create({
  baseURL: import.meta.env.VITE_OWM_BASE_URL ?? 'https://api.openweathermap.org/data/2.5',
  timeout: 8000,
  params: { units: 'metric', lang: 'uk' },
})

weatherClient.interceptors.request.use((config) => {
  if (!API_KEY) {
    throw new Error('Додайте API-ключ OpenWeatherMap у файл .env (VITE_OWM_API_KEY).')
  }
  config.params = { ...config.params, appid: API_KEY }
  return config
})

export async function getCurrentWeatherByCity(city: string): Promise<CurrentWeatherDTO> {
  const { data } = await weatherClient.get<CurrentWeatherDTO>('/weather', { params: { q: city } })
  return data
}

export async function getCurrentWeatherByCoords(
  lat: number,
  lon: number,
): Promise<CurrentWeatherDTO> {
  const { data } = await weatherClient.get<CurrentWeatherDTO>('/weather', {
    params: { lat, lon },
  })
  return data
}

export async function getForecastByCity(city: string): Promise<ForecastResponseDTO> {
  const { data } = await weatherClient.get<ForecastResponseDTO>('/forecast', {
    params: { q: city },
  })
  return data
}

export async function getAirPollutionByCoords(
  lat: number,
  lon: number,
): Promise<AirPollutionResponseDTO> {
  const { data } = await weatherClient.get<AirPollutionResponseDTO>('/air_pollution', {
    params: { lat, lon },
  })
  return data
}

export function isCityNotFoundError(error: unknown): boolean {
  if (!axios.isAxiosError<OpenWeatherErrorDTO>(error)) return false

  const response = error.response
  return response?.status === 404
    && Number(response.data?.cod) === 404
    && response.data?.message?.trim().toLowerCase() === 'city not found'
}

export async function getNearbyByCoords(lat: number, lon: number): Promise<CurrentWeatherDTO[]> {
  try {
    const { data } = await weatherClient.get<NearbyResponseDTO>('/find', {
      params: { lat, lon, cnt: 5 },
    })
    return data.list.filter((place) => Math.abs(place.coord.lat - lat) + Math.abs(place.coord.lon - lon) > 0.02).slice(0, 4)
  } catch (error) {
    if (!axios.isAxiosError(error) || ![401, 403].includes(error.response?.status ?? 0)) {
      throw error
    }

    const fallbackCities = ['Vinnytsia', 'Lviv', 'Odesa', 'Chernihiv']
    const places = await Promise.all(fallbackCities.map(getCurrentWeatherByCity))
    return places
  }
}
