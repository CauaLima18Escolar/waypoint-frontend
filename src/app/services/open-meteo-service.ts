import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable, switchMap, throwError } from 'rxjs';
import { ForecastResponse } from '../models/OpenMeteoModels';
import { GeocodingService } from './geocoding-service';

/**
 * Serviço responsável por realizar a comunicação com a API de tempo OpenMeteo e
 * obter dados relativos ao clima de um determindo local.
 * 
 * @author CauaAraujo
 */
@Service()
export class OpenMeteoService {
    private readonly OPEN_METEO_URL = "https://api.open-meteo.com/v1";
    private readonly httpClient = inject(HttpClient);
    private readonly geocodingService = inject(GeocodingService);

    public getForecast(cityName: string): Observable<ForecastResponse> {
        return this.geocodingService.searchByName(cityName).pipe(
            switchMap(response => {
                const city = response[0]

                if (!city) {
                    return throwError(() => new Error(`Cidade "${cityName}" não encontrada.`));
                }

                const params = new HttpParams()
                    .set('latitude', city.latitude)
                    .set('longitude', city.longitude)
                    .set('current', 'temperature_2m,wind_speed_10m')
                    .set('hourly', 'temperature_2m');

                return this.httpClient.get<ForecastResponse>(`${this.OPEN_METEO_URL}/forecast`, { params });
            })
        );
    }
}
