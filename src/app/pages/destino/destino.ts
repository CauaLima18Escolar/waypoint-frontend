import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, firstValueFrom, of } from 'rxjs';
import { WeatherPanel } from '../../components/weather/weather-panel/weather-panel';
import { CardAtividade } from '../../components/cards/card-atividade/card-atividade';
import { DESTINATIONS } from '../../data/destinations';
import { CityLocation, Destination, WeatherForecast } from '../../models/domain';
import { WikipediaService } from '../../services/wikipedia-service';
import { WikipediaSummaryResponse } from '../../models/WikipediaModels';
import { WeatherService } from '../../services/weather-service';
import { OpenMeteoService } from '../../services/open-meteo-service';

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=1800&q=85';
const LOCAL_INFO_FALLBACK = 'Consulte informações locais';

@Component({
  imports: [DecimalPipe, RouterLink, WeatherPanel, CardAtividade],
  selector: 'app-destino',
  styleUrl: './destino.css',
  templateUrl: './destino.html',
})
export class Destino implements OnInit {
  protected readonly destination = signal<Destination | null>(null);
  protected readonly forecast = signal<WeatherForecast | null>(null);
  protected readonly place = signal<WikipediaSummaryResponse | null>(null);
  protected readonly loading = signal(true);
  protected readonly errorMessage = signal('');

  private readonly route = inject(ActivatedRoute);
  private readonly weatherService = inject(WeatherService);
  private readonly openMeteoService = inject(OpenMeteoService);
  private readonly wikipediaService = inject(WikipediaService);
  private readonly destroyRef = inject(DestroyRef);
  private loadSequence = 0;

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      void this.loadDestination(params.get('slug') ?? '');
    });
  }

  private async loadDestination(slug: string): Promise<void> {
    const sequence = ++this.loadSequence;
    const isStale = () => sequence !== this.loadSequence;

    this.resetState();

    try {
      const destination = await this.resolveDestination(slug);

      if (!destination) {
        if (!isStale()) {
          this.errorMessage.set(
            `Não encontramos “${this.slugToQuery(slug)}”. Confira o nome da cidade e tente novamente.`,
          );
          this.loading.set(false);
        }
        return;
      }

      const [forecast, place] = await this.fetchDestinationData(destination);
      if (isStale()) return;

      this.destination.set(destination);
      this.place.set(place);
      this.forecast.set(forecast);
      this.loading.set(false);
    } catch (error: unknown) {
      if (isStale()) return;
      this.loading.set(false);
      this.errorMessage.set(this.buildErrorMessage(error));
    }
  }

  private resetState(): void {
    this.loading.set(true);
    this.destination.set(null);
    this.forecast.set(null);
    this.place.set(null);
    this.errorMessage.set('');
  }

  /** Procura entre os destinos curados e, se não achar, busca a cidade pelo nome. */
  private async resolveDestination(slug: string): Promise<Destination | null> {
    const curated = DESTINATIONS.find((item) => item.slug === slug.toLocaleLowerCase());
    if (curated) return curated;

    const location = await firstValueFrom(this.weatherService.searchCity(this.slugToQuery(slug)));
    return location ? this.createCityDestination(location) : null;
  }

  /** Busca previsão e resumo da Wikipedia em paralelo; falha na Wikipedia não derruba a página. */
  private fetchDestinationData(
    destination: Destination,
  ): Promise<[WeatherForecast, WikipediaSummaryResponse | null]> {
    return Promise.all([
      firstValueFrom(this.weatherService.forecast(destination.latitude, destination.longitude)),
      firstValueFrom(
        this.wikipediaService
          .getCitySummary(destination.name)
          .pipe(catchError(() => of(null))),
      ),
    ]);
  }

  private slugToQuery(slug: string): string {
    return slug.replace(/-/g, ' ').trim();
  }

  private buildErrorMessage(error: unknown): string {
    const base = 'Não foi possível carregar a previsão agora.';
    return error instanceof Error ? `${base} ${error.message}` : `${base} Tente novamente em instantes.`;
  }

  private createCityDestination(location: CityLocation): Destination {
    return {
      slug: location.name.toLocaleLowerCase().replace(/\s+/g, '-'),
      name: location.name,
      country: location.country,
      region: 'Destino global',
      latitude: location.latitude,
      longitude: location.longitude,
      image: DEFAULT_IMAGE,
      description: `Descubra ${location.name} e planeje sua viagem com uma previsão local atualizada.`,
      culture: 'Explore a cidade com curiosidade, respeite os costumes locais e peça recomendações a quem vive por aqui.',
      attractions: ['Explore o centro da cidade', 'Conheça os mercados locais', 'Descubra os bairros a pé'],
      bestSeason: 'Consulte a previsão e as condições sazonais locais',
      language: LOCAL_INFO_FALLBACK,
      currency: LOCAL_INFO_FALLBACK,
    };
  }

  protected weatherIcon(code: number): string {
    if (code === 0) return '☀️';
    if (code <= 3) return '🌤️';
    if (code <= 48) return '🌫️';
    if (code <= 67 || (code >= 80 && code <= 82)) return '🌧️';
    if (code <= 77) return '❄️';
    if (code >= 95) return '⛈️';
    return '🌦️';
  }
}