import './style.css'
import { getCurrentWeather, searchLocation } from './services/openMeteo'
import {
  cityInput,
  clearValidationError,
  searchButton,
  searchForm,
  showLoading,
  showNoResults,
  showSuccess,
  showValidationError,
} from './ui/searchView'

// Remove a mensagem de validação assim que o usuário modifica o texto.
cityInput.addEventListener('input', clearValidationError)

// Captura o envio do formulário pelo botão de busca ou pela tecla Enter.
searchForm.addEventListener('submit', async (event) => {
  // Impede que o navegador recarregue a página ao enviar o formulário.
  event.preventDefault()

  // Ignora novos envios enquanto uma busca estiver em andamento.
  if (searchButton.disabled) return

  // Remove espaços nas extremidades e verifica se o campo foi preenchido.
  const city = cityInput.value.trim()
  if (!city) {
    showValidationError()
    return
  }

  clearValidationError()
  showLoading()

  try {
    // Primeiro, localiza a cidade para obter as coordenadas e o fuso horário.
    const location = await searchLocation(city)
    if (!location) {
      showNoResults()
      return
    }

    // Consulta o clima somente quando a localização retornada é válida.
    const weather = await getCurrentWeather(
      location.latitude,
      location.longitude,
      location.timezone,
    )
    if (!weather) {
      showNoResults()
      return
    }

    // Exibe todos os dados de uma só vez, encerrando o carregamento.
    showSuccess(location, weather)
  } catch {
    // Garante a liberação do formulário mesmo diante de uma falha inesperada.
    showNoResults()
  }
})
