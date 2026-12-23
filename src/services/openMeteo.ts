import type { Location } from '../types/location'
import type { CurrentWeather, WeatherUnits, WeatherValues } from '../types/weather'

// Mantém a compatibilidade com os tipos exportados anteriormente pelo serviço.
export type { Location, CurrentWeather, WeatherUnits, WeatherValues }

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search'
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'
const REQUEST_TIMEOUT_MS = 10_000

// Formato da data retornada pela API: 2026-12-23T14:30, com segundos opcionais.
const LOCAL_TIME_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/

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
].join(',')

// Unidades obrigatórias que não podem estar vazias.
const REQUIRED_UNITS = [
  'time',
  'temperature_2m',
  'relative_humidity_2m',
  'apparent_temperature',
  'precipitation_probability',
  'wind_speed_10m',
  'wind_direction_10m',
  'weather_code',
]

// As funções abaixo conferem os tipos dos dados que recebemos da API.
// A expressão "value is" informa ao TypeScript qual é o tipo após a validação.
function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isFiniteNumber(value: unknown): value is number {
  return Number.isFinite(value)
}

// Aceita números finitos dentro do intervalo informado, incluindo zero.
function isNumberInRange(value: unknown, min: number, max: number): value is number {
  if (!isFiniteNumber(value)) return false

  return value >= min && value <= max
}

// Centraliza as requisições e transforma falhas HTTP, da API e de rede em null.
async function fetchJson(
  endpoint: string,
  params: Record<string, string>,
): Promise<Record<string, unknown> | null> {
  // URLSearchParams codifica espaços, acentos e outros caracteres.
  const url = new URL(endpoint)
  url.search = new URLSearchParams(params).toString()

  // Cancela a requisição se a API demorar mais de 10 segundos para responder.
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(url, { signal: controller.signal })

    if (!response.ok) return null

    const data: unknown = await response.json()

    if (!isObject(data)) return null
    if (data.error) return null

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

  const data = await fetchJson(GEOCODING_URL, {
    name: city.trim(),
    count: '1',
    language: 'pt',
    format: 'json',
  })

  if (!data) return null

  const results = data.results
  if (!Array.isArray(results)) return null

  const firstResult = results[0]
  if (!isObject(firstResult)) return null

  const { name, latitude, longitude, timezone, country_code } = firstResult

  // Valida os dados necessários para identificar a cidade e consultar seu clima.
  if (!isNonEmptyString(name)) return null
  if (!isNumberInRange(latitude, -90, 90)) return null
  if (!isNumberInRange(longitude, -180, 180)) return null
  if (!isNonEmptyString(timezone)) return null

  // O código do país deve ter duas letras maiúsculas, como BR ou DE.
  if (typeof country_code !== 'string' || !/^[A-Z]{2}$/.test(country_code)) return null

  return { name, latitude, longitude, timezone, country_code }
}

// Valida a data e a hora local da cidade, inclusive dias inexistentes no calendário.
function isValidLocalTime(value: unknown): value is string {
  if (typeof value !== 'string' || !LOCAL_TIME_PATTERN.test(value)) return false

  // Usa UTC apenas na validação para evitar interferência do fuso do navegador.
  const date = new Date(`${value}Z`)
  if (!Number.isFinite(date.getTime())) return false

  // Compara a data convertida com a original para rejeitar dias inexistentes.
  const convertedTime = date.toISOString().slice(0, 16)
  const originalTime = value.slice(0, 16)
  return convertedTime === originalTime
}

// Confere os valores obrigatórios e os limites de cada indicador meteorológico.
function isWeatherValues(value: unknown): value is WeatherValues {
  if (!isObject(value)) return false

  if (!isValidLocalTime(value.time)) return false
  if (!isFiniteNumber(value.temperature_2m)) return false
  if (!isNumberInRange(value.relative_humidity_2m, 0, 100)) return false
  if (!isFiniteNumber(value.apparent_temperature)) return false
  if (value.is_day !== 0 && value.is_day !== 1) return false
  if (!isNumberInRange(value.precipitation_probability, 0, 100)) return false

  // A velocidade deve ser um número válido e não pode ser negativa.
  if (!isFiniteNumber(value.wind_speed_10m)) return false
  if (value.wind_speed_10m < 0) return false

  if (!isNumberInRange(value.wind_direction_10m, 0, 360)) return false
  if (!Number.isInteger(value.weather_code)) return false

  return true
}

// Exige as unidades dos indicadores obrigatórios. is_day pode ter unidade vazia.
function isWeatherUnits(value: unknown): value is WeatherUnits {
  if (!isObject(value)) return false
  if (typeof value.is_day !== 'string') return false

  for (const unit of REQUIRED_UNITS) {
    if (!isNonEmptyString(value[unit])) return false
  }

  return true
}

// Consulta o clima atual usando as coordenadas e o fuso horário da localização.
export async function getCurrentWeather(
  latitude: number,
  longitude: number,
  timezone: string,
): Promise<CurrentWeather | null> {
  if (!isNumberInRange(latitude, -90, 90)) return null
  if (!isNumberInRange(longitude, -180, 180)) return null
  if (!isNonEmptyString(timezone)) return null

  const data = await fetchJson(FORECAST_URL, {
    latitude: String(latitude),
    longitude: String(longitude),
    current: CURRENT_VARIABLES,
    timezone,
  })

  // Só entrega o resultado quando os valores e as unidades estão completos.
  if (!data) return null
  if (!isWeatherValues(data.current)) return null
  if (!isWeatherUnits(data.current_units)) return null

  return { current: data.current, current_units: data.current_units }
}
