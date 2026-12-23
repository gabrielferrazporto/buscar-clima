// Valores meteorológicos obrigatórios para exibir o clima atual.
export type WeatherValues = {
  time: string
  temperature_2m: number
  relative_humidity_2m: number
  apparent_temperature: number
  is_day: 0 | 1
  precipitation_probability: number
  wind_speed_10m: number
  wind_direction_10m: number
  weather_code: number
}

// Unidades de medida correspondentes a cada valor meteorológico.
export type WeatherUnits = {
  time: string
  temperature_2m: string
  relative_humidity_2m: string
  apparent_temperature: string
  is_day: string
  precipitation_probability: string
  wind_speed_10m: string
  wind_direction_10m: string
  weather_code: string
}

// Resposta validada da API, contendo os valores e suas unidades.
export type CurrentWeather = {
  current: WeatherValues
  current_units: WeatherUnits
}

// Descrição e ícones usados para representar uma condição meteorológica.
export type WeatherCondition = {
  description: string
  icon: string
  nightIcon?: string
}
