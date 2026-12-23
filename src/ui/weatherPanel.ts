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
  const current = weather.current
  const units = weather.current_units
  const condition = getWeatherCondition(current.weather_code, current.is_day)

  // Insere os dados como texto para evitar a execução de HTML vindo da API.
  function setText(id: string, text: string): void {
    result.getElementById(id)!.textContent = text
  }

  setText('weather-temperature', formatTemperature(current.temperature_2m, units.temperature_2m))
  setText('weather-location', `${location.name}, ${location.country_code}`)
  setText('weather-date', formatLocalDate(current.time))
  setText('weather-period', formatDayPeriod(current.is_day))
  setText('weather-period-icon', current.is_day === 1 ? '☀️' : '🌙')
  setText('weather-condition', condition.description)
  setText('weather-condition-icon', condition.icon)

  // Preenche os quatro cartões, usando as unidades recebidas da API.
  setText('weather-humidity', formatPercentage(current.relative_humidity_2m, units.relative_humidity_2m))
  setText('weather-apparent-temperature', formatTemperature(current.apparent_temperature, units.apparent_temperature))
  setText(
    'weather-precipitation-probability',
    formatPercentage(current.precipitation_probability, units.precipitation_probability),
  )
  setText('weather-wind-speed', formatWindSpeed(current.wind_speed_10m, units.wind_speed_10m))
  setText('weather-wind-direction', formatWindDirection(current.wind_direction_10m, units.wind_direction_10m))

  // Substitui o conteúdo anterior pelo resultado recém-montado.
  panel.replaceChildren(result)
}
