// Dados da cidade retornados pela geocodificação da Open-Meteo.
export type Location = {
  name: string
  latitude: number
  longitude: number
  timezone: string
  country_code: string
}
