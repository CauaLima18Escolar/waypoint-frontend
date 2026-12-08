import { ForecastDay, Suitability, TripType } from '../models/domain';

interface TripPreference {
  temperature: [number, number];
  weights: { temperature: number; rain: number; wind: number; clouds: number };
}

const PREFERENCES: Record<TripType, TripPreference> = {
  beach: {
    temperature: [25, 32],
    weights: { temperature: 0.4, rain: 0.2, wind: 0.1, clouds: 0.3 },
  },
  'road-trip': {
    temperature: [15, 27],
    weights: { temperature: 0.2, rain: 0.35, wind: 0.2, clouds: 0.25 },
  },
  camping: {
    temperature: [16, 25],
    weights: { temperature: 0.3, rain: 0.35, wind: 0.2, clouds: 0.15 },
  },
  hiking: {
    temperature: [12, 24],
    weights: { temperature: 0.35, rain: 0.35, wind: 0.2, clouds: 0.1 },
  },
  'city-tour': {
    temperature: [15, 26],
    weights: { temperature: 0.25, rain: 0.3, wind: 0.15, clouds: 0.3 },
  },
  'outdoor-sports': {
    temperature: [14, 24],
    weights: { temperature: 0.3, rain: 0.3, wind: 0.25, clouds: 0.15 },
  },
};

export interface TripAssessment {
  score: number;
  suitability: Suitability;
  reasons: string[];
  packing: string[];
}

export const TRIP_TYPES: { id: TripType; label: string }[] = [
  { id: 'beach', label: 'Praia' },
  { id: 'road-trip', label: 'Viagem de carro' },
  { id: 'camping', label: 'Acampamento' },
  { id: 'hiking', label: 'Trilha' },
  { id: 'city-tour', label: 'Passeio urbano' },
  { id: 'outdoor-sports', label: 'Esportes ao ar livre' },
];

const SUITABILITY_RANK: Record<Suitability, number> = {
  good: 2,
  caution: 1,
  avoid: 0,
};

export function classifyScore(score: number): Suitability {
  if (score > 80) return 'good';
  if (score < 50) return 'avoid';
  return 'caution';
}

export function suitabilityLabel(suitability: Suitability): string {
  if (suitability === 'good') return 'Excelente';
  if (suitability === 'caution') return 'Moderado';
  return 'Cuidado';
}

export function assessTrip(day: ForecastDay, type: TripType): TripAssessment {
  const preference = PREFERENCES[type];
  const temperature = (day.high + day.low) / 2;
  const temperatureScore = temperatureSuitability(temperature, preference.temperature);
  const rainScore = 100 - day.rainProbability;
  const windScore = Math.max(0, 100 - Math.max(0, day.windSpeed - 15) * 2.5);
  const cloudScore = 100 - day.cloudCover;
  const { weights } = preference;
  const score = Math.round(
    temperatureScore * weights.temperature +
      rainScore * weights.rain +
      windScore * weights.wind +
      cloudScore * weights.clouds,
  );
  const thunderstorm = day.weatherCode >= 95;
  const hazardous = thunderstorm || day.windSpeed >= 60 || day.rainProbability >= 70;
  const suitability: Suitability = hazardous ? 'avoid' : classifyScore(score);

  const reasons = [
    temperature >= preference.temperature[0] && temperature <= preference.temperature[1]
      ? `Temperatura agradável: ${Math.round(temperature)}°C`
      : `Temperatura fora da faixa ideal: ${Math.round(temperature)}°C`,
    day.rainProbability >= 70
      ? `Alta chance de chuva: ${day.rainProbability}%`
      : day.rainProbability >= 40
        ? `Possibilidade de chuva: ${day.rainProbability}%`
        : `Baixa chance de chuva: ${day.rainProbability}%`,
    day.windSpeed >= 60
      ? `Vento muito forte: ${Math.round(day.windSpeed)} km/h`
      : `Vento de ${Math.round(day.windSpeed)} km/h`,
    day.cloudCover >= 70
      ? `Céu bem nublado: ${day.cloudCover}%`
      : `Nebulosidade de ${day.cloudCover}%`,
  ];

  if (thunderstorm) reasons.push('Previsão de trovoadas');

  return {
    score,
    suitability,
    reasons,
    packing: packingSuggestions(temperature, day),
  };
}

export function bestTravelDay(days: ForecastDay[], type: TripType): ForecastDay | null {
  if (days.length === 0) return null;
  return days.reduce((best, day) => {
    const current = assessTrip(best, type);
    const candidate = assessTrip(day, type);
    const rankDifference = SUITABILITY_RANK[candidate.suitability] - SUITABILITY_RANK[current.suitability];
    if (rankDifference !== 0) return rankDifference > 0 ? day : best;
    return candidate.score > current.score ? day : best;
  });
}

function temperatureSuitability(temperature: number, ideal: [number, number]): number {
  if (temperature >= ideal[0] && temperature <= ideal[1]) return 100;
  const distance = temperature < ideal[0] ? ideal[0] - temperature : temperature - ideal[1];
  return Math.max(0, 100 - distance * 8);
}

function packingSuggestions(temperature: number, day: ForecastDay): string[] {
  const suggestions = new Set<string>();
  if (temperature >= 22 || day.cloudCover < 35) suggestions.add('Protetor solar');
  if (day.rainProbability >= 35) suggestions.add('Capa de chuva');
  if (day.windSpeed >= 25) suggestions.add('Corta-vento');
  if (temperature < 16) suggestions.add('Roupas em camadas');
  if (temperature >= 27) suggestions.add('Roupas leves e água');
  if (suggestions.size === 0) suggestions.add('Calçado confortável');
  return [...suggestions];
}
