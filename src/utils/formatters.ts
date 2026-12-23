// Formata números em português, com a quantidade máxima de casas decimais informada.
function formatNumber(value: number, maximumFractionDigits: number): string {
  return value.toLocaleString('pt-BR', { maximumFractionDigits })
}

// Temperaturas usam até uma casa decimal e a unidade retornada pela API.
export function formatTemperature(value: number, unit: string): string {
  return `${formatNumber(value, 1)} ${unit}`
}

// Umidade e probabilidade de precipitação são exibidas sem casas decimais.
export function formatPercentage(value: number, unit: string): string {
  return `${formatNumber(value, 0)}${unit}`
}

// A velocidade do vento usa até uma casa decimal.
export function formatWindSpeed(value: number, unit: string): string {
  return `${formatNumber(value, 1)} ${unit}`
}

// Pontos cardeais e colaterais na ordem dos setores de 45 graus.
const WIND_DIRECTIONS = [
  'Norte',
  'Nordeste',
  'Leste',
  'Sudeste',
  'Sul',
  'Sudoeste',
  'Oeste',
  'Noroeste',
]

export function formatWindDirection(degrees: number, unit: string): string {
  // Cada direção cobre um setor de 45 graus.
  const sector = Math.round(degrees / 45)

  // O resto da divisão faz o último setor (360°) voltar ao Norte.
  const index = sector % WIND_DIRECTIONS.length
  const direction = WIND_DIRECTIONS[index]

  // Preserva o ângulo recebido ao exibi-lo em graus inteiros.
  return `${direction} (${formatNumber(degrees, 0)}${unit})`
}

// A API informa 1 para dia e 0 para noite.
export function formatDayPeriod(isDay: 0 | 1): string {
  return isDay === 1 ? 'Dia' : 'Noite'
}

// Usa apenas a data local fornecida pela API para preservar o dia da cidade.
export function formatLocalDate(time: string): string {
  const date = new Date(`${time.slice(0, 10)}T00:00:00Z`)

  return date.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  })
}
