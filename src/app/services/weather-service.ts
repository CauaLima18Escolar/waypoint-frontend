import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, shareReplay, tap } from 'rxjs';
import { CityLocation, WeatherForecast } from '../models/WeatherModels';

interface GeocodingResponse {
  results?: Array<{
    name: string;
    country?: string;
    latitude: number;
    longitude: number;
  }>;
}

interface OpenMeteoResponse {
  current: {
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
    cloud_cover: number;
    is_day: number;
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
    wind_speed_10m_max: number[];
    cloud_cover_mean: number[];
  };
}

@Injectable({ providedIn: 'root' })
export class WeatherService {
  private readonly http = inject(HttpClient);
  private readonly forecastCache = new Map<string, Observable<WeatherForecast>>();

  searchCity(query: string): Observable<CityLocation | null> {
    const params = new HttpParams()
      .set('name', query)
      .set('count', 1)
      .set('language', 'pt')
      .set('format', 'json');

    return this.http
      .get<GeocodingResponse>('https://geocoding-api.open-meteo.com/v1/search', { params })
      .pipe(
        map((response) => {
          const result = response.results?.[0];
          return result
            ? {
                name: result.name,
                country: result.country ?? '',
                latitude: result.latitude,
                longitude: result.longitude,
              }
            : null;
        }),
      );
  }

  forecast(latitude: number, longitude: number): Observable<WeatherForecast> {
    const key = `${latitude.toFixed(3)},${longitude.toFixed(3)}`;
    const cached = this.forecastCache.get(key);
    if (cached) return cached;

    const params = new HttpParams()
      .set('latitude', latitude)
      .set('longitude', longitude)
      .set(
        'current',
        'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,cloud_cover,is_day',
      )
      .set(
        'daily',
        'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,cloud_cover_mean',
      )
      .set('timezone', 'auto');

    const request = this.http
      .get<OpenMeteoResponse>('https://api.open-meteo.com/v1/forecast', { params })
      .pipe(
        map((response) => ({
          current: {
            temperature: response.current.temperature_2m,
            feelsLike: response.current.apparent_temperature,
            humidity: response.current.relative_humidity_2m,
            precipitation: response.current.precipitation,
            weatherCode: response.current.weather_code,
            windSpeed: response.current.wind_speed_10m,
            cloudCover: response.current.cloud_cover,
            isDay: response.current.is_day === 1,
          },
          days: response.daily.time.map((date, index) => ({
            date,
            weatherCode: response.daily.weather_code[index] ?? 0,
            high: response.daily.temperature_2m_max[index] ?? 0,
            low: response.daily.temperature_2m_min[index] ?? 0,
            rainProbability: response.daily.precipitation_probability_max[index] ?? 0,
            windSpeed: response.daily.wind_speed_10m_max[index] ?? 0,
            cloudCover: response.daily.cloud_cover_mean[index] ?? 0,
          })),
        })),
        tap({ error: () => this.forecastCache.delete(key) }),
        shareReplay({ bufferSize: 1, refCount: false }),
      );

    this.forecastCache.set(key, request);
    return request;
  }
}
