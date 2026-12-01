export interface WeatherConditionDTO {
  id: number
  main: string
  description: string
  icon: string
}

export interface CurrentWeatherDTO {
  id: number
  name: string
  dt: number
  timezone: number
  coord: { lat: number; lon: number }
  main: {
    temp: number
    feels_like: number
    temp_min: number
    temp_max: number
    humidity: number
    pressure: number
  }
  wind: { speed: number; deg: number }
  sys: { country: string; sunrise: number; sunset: number }
  weather: WeatherConditionDTO[]
}

export interface ForecastItemDTO {
  dt: number
  dt_txt: string
  main: { temp: number; feels_like: number; temp_min: number; temp_max: number; humidity: number }
  wind: { speed: number; deg: number }
  weather: WeatherConditionDTO[]
}

export interface ForecastResponseDTO {
  city: {
    id: number
    name: string
    country: string
    timezone: number
    coord: { lat: number; lon: number }
    sunrise: number
    sunset: number
  }
  list: ForecastItemDTO[]
}

export interface NearbyResponseDTO {
  list: CurrentWeatherDTO[]
}
