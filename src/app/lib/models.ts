export type TripType =
  | 'beach'
  | 'road-trip'
  | 'camping'
  | 'hiking'
  | 'city-tour'
  | 'outdoor-sports';

export type Suitability = 'good' | 'caution' | 'avoid';

export interface Destination {
  slug: string;
  name: string;
  country: string;
  region: string;
  latitude: number;
  longitude: number;
  image: string;
  description: string;
  culture: string;
  attractions: string[];
  bestSeason: string;
  language: string;
  currency: string;
}

export interface ForecastDay {
  date: string;
  weatherCode: number;
  high: number;
  low: number;
  rainProbability: number;
  windSpeed: number;
  cloudCover: number;
}

export interface WeatherForecast {
  current: {
    temperature: number;
    feelsLike: number;
    humidity: number;
    precipitation: number;
    weatherCode: number;
    windSpeed: number;
    cloudCover: number;
    isDay: boolean;
  };
  days: ForecastDay[];
}

export interface CityLocation {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}
