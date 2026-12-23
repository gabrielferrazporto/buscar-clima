import type { Location } from '../types/location'
import type { CurrentWeather } from '../types/weather'
import {
  formatDayPeriod,
  formatLocalDate,
  formatPercentage,
  formatTemperature,
  formatWindDirection,
  formatWindSpeed,
} from '../utils/formatters'
import { getWeatherCondition } from '../utils/weatherCode'

// Preenche o painel com os dados já validados pelo serviço de clima.
export function renderWeatherPanel(
  panel: HTMLElement,
  location: Location,
  weather: CurrentWeather,
): void {
  // Clona o modelo HTML para montar um novo resultado a cada busca.
  const template = document.querySelector<HTMLTemplateElement>('#weather-result-template')!
  const result = template.content.cloneNode(true) as DocumentFragment
  const { current, current_units: units } = weather
  const condition = getWeatherCondition(current.weather_code, current.is_day)

  // Insere os dados como texto para evitar a execução de HTML vindo da API.
  result.querySelector('#weather-temperature')!.textContent = formatTemperature(current.temperature_2m, units.temperature_2m)
  result.querySelector('#weather-location')!.textContent = `${location.name}, ${location.country_code}`
  result.querySelector('#weather-date')!.textContent = formatLocalDate(current.time)
  result.querySelector('#weather-period')!.textContent = formatDayPeriod(current.is_day)
  result.querySelector('#weather-period-icon')!.textContent = current.is_day === 1 ? '☀️' : '🌙'
  result.querySelector('#weather-condition')!.textContent = condition.description
  result.querySelector('#weather-condition-icon')!.textContent = condition.icon

  // Preenche os quatro cartões, usando as unidades recebidas da API.
  result.querySelector('#weather-humidity')!.textContent = formatPercentage(
    current.relative_humidity_2m, units.relative_humidity_2m,
  )
  result.querySelector('#weather-apparent-temperature')!.textContent = formatTemperature(
    current.apparent_temperature, units.apparent_temperature,
  )
  result.querySelector('#weather-precipitation-probability')!.textContent = formatPercentage(
    current.precipitation_probability, units.precipitation_probability,
  )
  result.querySelector('#weather-wind-speed')!.textContent = formatWindSpeed(
    current.wind_speed_10m, units.wind_speed_10m,
  )
  result.querySelector('#weather-wind-direction')!.textContent = formatWindDirection(
    current.wind_direction_10m, units.wind_direction_10m,
  )

  // Substitui o conteúdo anterior pelo resultado recém-montado.
  panel.replaceChildren(result)
}
