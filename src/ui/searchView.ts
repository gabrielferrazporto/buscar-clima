import type { Location } from '../types/location'
import type { CurrentWeather } from '../types/weather'
import { renderWeatherPanel } from './weatherPanel'

// Controles do formulário e região que recebe os estados da busca.
export const searchForm = document.querySelector<HTMLFormElement>('#search-form')!
export const cityInput = document.querySelector<HTMLInputElement>('#city')!
export const searchButton = searchForm.querySelector<HTMLButtonElement>('button')!
const searchFeedback = document.querySelector<HTMLElement>('#search-feedback')!
const searchStatus = document.querySelector<HTMLElement>('#search-status')!
const weatherPanel = document.querySelector<HTMLElement>('#weather-panel')!

// Informa que a entrada é inválida sem modificar o painel atual.
export function showValidationError(): void {
  cityInput.setAttribute('aria-invalid', 'true')
  searchFeedback.textContent = 'Digite o nome de uma cidade'
  cityInput.focus()
}

// Remove o feedback de validação quando o usuário edita o campo ou envia uma cidade.
export function clearValidationError(): void {
  cityInput.removeAttribute('aria-invalid')
  searchFeedback.textContent = ''
}

// Substitui o painel pelo modelo HTML do estado informado.
function renderPanelState(state: 'loading' | 'no-results'): void {
  const template = document.querySelector<HTMLTemplateElement>(`#weather-${state}-template`)!
  weatherPanel.replaceChildren(template.content.cloneNode(true))

  // Anuncia a mesma mensagem exibida no painel para tecnologias assistivas.
  searchStatus.textContent = weatherPanel.querySelector('.panel-state p')!.textContent
}

// Oculta o resultado anterior, apresenta o progresso e bloqueia novos envios.
export function showLoading(): void {
  // Mantém o foco no formulário quando o botão que iniciou a busca é desabilitado.
  if (document.activeElement === searchButton) {
    cityInput.focus()
  }

  searchButton.disabled = true
  renderPanelState('loading')
}

// Exibe o resultado completo e libera o formulário para uma nova consulta.
export function showSuccess(location: Location, weather: CurrentWeather): void {
  renderWeatherPanel(weatherPanel, location, weather)
  searchButton.disabled = false
  // Comunica que os dados da cidade já estão disponíveis no painel.
  searchStatus.textContent = `Informações do clima de ${location.name}, ${location.country_code} carregadas.`
}

// Informa a indisponibilidade dos dados e permite que o usuário tente novamente.
export function showNoResults(): void {
  renderPanelState('no-results')
  searchButton.disabled = false
}
