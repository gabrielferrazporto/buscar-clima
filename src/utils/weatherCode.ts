import type { WeatherCondition } from '../types/weather'

export type { WeatherCondition }

// Tabela de códigos WMO com descrições em português e ícones representativos.
const WEATHER_CONDITIONS: Record<number, WeatherCondition> = {
  // Condições de céu, com variação de dia e noite quando aplicável.
  0: { description: 'Céu limpo', icon: '☀️', nightIcon: '🌙' },
  1: { description: 'Predominantemente limpo', icon: '🌤️', nightIcon: '🌙☁️' },
  2: { description: 'Parcialmente nublado', icon: '⛅', nightIcon: '☁️🌙☁️' },
  3: { description: 'Céu encoberto', icon: '☁️' },

  // Neblina e chuvisco.
  45: { description: 'Neblina', icon: '🌫️' },
  48: { description: 'Neblina com formação de geada', icon: '🌫️❄️' },
  51: { description: 'Chuvisco leve', icon: '☁️💧' },
  53: { description: 'Chuvisco moderado', icon: '☁️💧' },
  55: { description: 'Chuvisco intenso', icon: '☁️💧' },
  56: { description: 'Chuvisco congelante leve', icon: '☁️💧❄️' },
  57: { description: 'Chuvisco congelante intenso', icon: '☁️💧❄️' },

  // Chuva e chuva congelante.
  61: { description: 'Chuva leve', icon: '🌧️' },
  63: { description: 'Chuva moderada', icon: '🌧️' },
  65: { description: 'Chuva forte', icon: '🌧️💧' },
  66: { description: 'Chuva congelante leve', icon: '🌧️❄️' },
  67: { description: 'Chuva congelante forte', icon: '🌧️❄️' },

  // Neve e grãos de neve.
  71: { description: 'Neve leve', icon: '🌨️' },
  73: { description: 'Neve moderada', icon: '🌨️' },
  75: { description: 'Neve intensa', icon: '🌨️❄️' },
  77: { description: 'Grãos de neve', icon: '❄️' },

  // Pancadas de chuva ou neve.
  80: { description: 'Pancadas de chuva leves', icon: '🌧️' },
  81: { description: 'Pancadas de chuva moderadas', icon: '🌧️' },
  82: { description: 'Pancadas de chuva violentas', icon: '🌧️💧' },
  85: { description: 'Pancadas de neve leves', icon: '🌨️' },
  86: { description: 'Pancadas de neve fortes', icon: '🌨️❄️' },

  // Tempestades e granizo.
  95: { description: 'Tempestade', icon: '⛈️' },
  96: { description: 'Tempestade com granizo leve', icon: '⛈️🧊' },
  97: { description: 'Tempestade forte', icon: '⛈️⚡' },
  99: { description: 'Tempestade com granizo forte', icon: '⛈️⚡🧊' },
}

// Retorna a descrição e escolhe o ícone de acordo com o período do dia.
export function getWeatherCondition(code: number, isDay: 0 | 1): WeatherCondition {
  const condition = WEATHER_CONDITIONS[code]

  // Códigos novos ou desconhecidos continuam tendo uma representação visual.
  if (!condition) {
    return { description: 'Condição desconhecida', icon: '❔' }
  }

  let icon = condition.icon
  if (isDay === 0 && condition.nightIcon) {
    icon = condition.nightIcon
  }

  return { description: condition.description, icon }
}
