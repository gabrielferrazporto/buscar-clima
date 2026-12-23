export type Location = {
  name: string
  latitude: number
  longitude: number
  timezone: string
  country_code: string
}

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

export type WeatherUnits = Record<keyof WeatherValues, string>

export type CurrentWeather = {
  current: WeatherValues
  current_units: WeatherUnits
}

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'
const REQUEST_TIMEOUT_MS = 10_000

// Variáveis solicitadas à Open-Meteo, incluindo os volumes opcionais de chuva.
const CURRENT_VARIABLES = [
  'temperature_2m',
  'relative_humidity_2m',
  'apparent_temperature',
  'is_day',
  'precipitation',
  'rain',
  'precipitation_probability',
  'wind_speed_10m',
  'wind_direction_10m',
  'weather_code',
]

// Confere a estrutura de objetos vindos da API antes de acessar seus campos.
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

// Aceita números finitos dentro do intervalo informado, incluindo zero.
function isNumberInRange(value: unknown, min: number, max: number): value is number {
  return isFiniteNumber(value) && value >= min && value <= max
}

// Centraliza as requisições e transforma falhas HTTP, da API e de rede em null.
async function fetchJson(url: URL): Promise<Record<string, unknown> | null> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(url, { signal: controller.signal })

    if (!response.ok) return null

    const data: unknown = await response.json()

    if (!isRecord(data) || data.error) return null

    return data
  } catch {
    return null
  } finally {
    // Cancela o temporizador após receber e interpretar a resposta.
    clearTimeout(timeout)
  }
}

// Busca a primeira localização retornada pela API de geocodificação.
export async function searchLocation(city: string): Promise<Location | null> {
  if (!isNonEmptyString(city)) return null

  // URLSearchParams codifica espaços, acentos e outros caracteres do nome.
  const url = new URL(GEOCODING_URL)
  url.search = new URLSearchParams({
    name: city.trim(),
    count: '1',
    language: 'pt',
    format: 'json',
  }).toString()

  const data = await fetchJson(url)
  const results = data?.results

  if (!Array.isArray(results) || !isRecord(results[0])) return null

  const { name, latitude, longitude, timezone, country_code } = results[0]

  // Valida os dados necessários para identificar a cidade e consultar seu clima.
  if (
    !isNonEmptyString(name) ||
    !isNumberInRange(latitude, -90, 90) ||
    !isNumberInRange(longitude, -180, 180) ||
    !isNonEmptyString(timezone) ||
    typeof country_code !== 'string' ||
    !/^[A-Z]{2}$/.test(country_code)
  ) {
    return null
  }

  return { name, latitude, longitude, timezone, country_code }
}

// Valida a data e a hora local da cidade, inclusive dias inexistentes no calendário.
function isValidLocalTime(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(value)) {
    return false
  }

  // Usa UTC apenas na validação para evitar interferência do fuso do navegador.
  const date = new Date(`${value}Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 16) === value.slice(0, 16)
}

// Confere os valores obrigatórios e os limites de cada indicador meteorológico.
function isWeatherValues(value: unknown): value is WeatherValues {
  if (!isRecord(value)) return false

  return (
    isValidLocalTime(value.time) &&
    isFiniteNumber(value.temperature_2m) &&
    isNumberInRange(value.relative_humidity_2m, 0, 100) &&
    isFiniteNumber(value.apparent_temperature) &&
    (value.is_day === 0 || value.is_day === 1) &&
    isNumberInRange(value.precipitation_probability, 0, 100) &&
    isFiniteNumber(value.wind_speed_10m) && value.wind_speed_10m >= 0 &&
    isNumberInRange(value.wind_direction_10m, 0, 360) &&
    Number.isInteger(value.weather_code)
  )
}

// Exige as unidades dos indicadores obrigatórios. is_day pode ter unidade vazia.
function isWeatherUnits(value: unknown): value is WeatherUnits {
  if (!isRecord(value)) return false

  return (
    isNonEmptyString(value.time) &&
    isNonEmptyString(value.temperature_2m) &&
    isNonEmptyString(value.relative_humidity_2m) &&
    isNonEmptyString(value.apparent_temperature) &&
    typeof value.is_day === 'string' &&
    isNonEmptyString(value.precipitation_probability) &&
    isNonEmptyString(value.wind_speed_10m) &&
    isNonEmptyString(value.wind_direction_10m) &&
    isNonEmptyString(value.weather_code)
  )
}

// Consulta o clima atual usando as coordenadas e o fuso horário da localização.
export async function getCurrentWeather(
  latitude: number,
  longitude: number,
  timezone: string,
): Promise<CurrentWeather | null> {
  if (
    !isNumberInRange(latitude, -90, 90) ||
    !isNumberInRange(longitude, -180, 180) ||
    !isNonEmptyString(timezone)
  ) {
    return null
  }

  const url = new URL(FORECAST_URL)
  url.search = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: CURRENT_VARIABLES.join(','),
    timezone,
  }).toString()

  const data = await fetchJson(url)

  // Só entrega o resultado quando os valores e as unidades estão completos.
  if (!isWeatherValues(data?.current) || !isWeatherUnits(data?.current_units)) return null

  return { current: data.current, current_units: data.current_units }
}
