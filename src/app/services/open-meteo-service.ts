import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable, shareReplay, switchMap, tap, throwError } from 'rxjs';
import { CityLocation, WeatherForecast } from '../models/domain';
import { ForecastResponse } from '../models/OpenMeteoModels';
import { GeocodingService } from './geocoding-service';

const CURRENT_FIELDS = [
    'temperature_2m',
    'relative_humidity_2m',
    'apparent_temperature',
    'precipitation',
    'weather_code',
    'wind_speed_10m',
    'cloud_cover',
    'is_day',
].join(',');

const DAILY_FIELDS = [
    'weather_code',
    'temperature_2m_max',
    'temperature_2m_min',
    'precipitation_probability_max',
    'wind_speed_10m_max',
    'cloud_cover_mean',
].join(',');

/**
 * Serviço responsável por realizar a comunicação com a API de tempo OpenMeteo e
 * obter dados relativos ao clima de um determindo local.
 *
 * @author CauaAraujo
 */
@Injectable({ providedIn: 'root' })
export class OpenMeteoService {
    private readonly OPEN_METEO_URL = 'https://api.open-meteo.com/v1';
    private readonly httpClient = inject(HttpClient);
    private readonly geocodingService = inject(GeocodingService);
    private readonly forecastCache = new Map<string, Observable<WeatherForecast>>();

    public getForecast(cityName: string): Observable<WeatherForecast> {
        return this.geocodingService.searchByName(cityName, 1).pipe(
            switchMap(response => {
                const city = response[0];

                if (!city) {
                    return throwError(() => new Error(`Cidade "${cityName}" não encontrada.`));
                }

                return this.forecast(city.latitude, city.longitude);
            }),
        );
    }

    public searchCity(query: string): Observable<CityLocation | null> {
        return this.geocodingService.searchByName(query, 1).pipe(
            map(results => {
                const city = results[0];
                return city
                    ? {
                        name: city.name,
                        country: city.country ?? '',
                        latitude: city.latitude,
                        longitude: city.longitude,
                    }
                    : null;
            }),
        );
    }

    public forecast(latitude: number, longitude: number): Observable<WeatherForecast> {
        const key = `${latitude.toFixed(3)},${longitude.toFixed(3)}`;
        const cached = this.forecastCache.get(key);
        if (cached) return cached;

        const params = new HttpParams()
            .set('latitude', latitude)
            .set('longitude', longitude)
            .set('current', CURRENT_FIELDS)
            .set('daily', DAILY_FIELDS)
            .set('timezone', 'auto');

        const request = this.httpClient
            .get<ForecastResponse>(`${this.OPEN_METEO_URL}/forecast`, { params })
            .pipe(
                map(response => this.toWeatherForecast(response)),
                tap({ error: () => this.forecastCache.delete(key) }),
                shareReplay({ bufferSize: 1, refCount: false }),
            );

        this.forecastCache.set(key, request);
        return request;
    }

    private toWeatherForecast(response: ForecastResponse): WeatherForecast {
        const current = response.current;
        const daily = response.daily;

        if (!current || !daily) {
            throw new Error('Resposta de previsão incompleta.');
        }

        return {
            current: {
                temperature: current.temperature_2m,
                feelsLike: current.apparent_temperature,
                humidity: current.relative_humidity_2m,
                precipitation: current.precipitation,
                weatherCode: current.weather_code,
                windSpeed: current.wind_speed_10m,
                cloudCover: current.cloud_cover,
                isDay: current.is_day === 1,
            },
            days: daily.time.map((date, index) => ({
                date,
                weatherCode: daily.weather_code[index] ?? 0,
                high: daily.temperature_2m_max[index] ?? 0,
                low: daily.temperature_2m_min[index] ?? 0,
                rainProbability: daily.precipitation_probability_max[index] ?? 0,
                windSpeed: daily.wind_speed_10m_max[index] ?? 0,
                cloudCover: daily.cloud_cover_mean[index] ?? 0,
            })),
        };
    }
}
