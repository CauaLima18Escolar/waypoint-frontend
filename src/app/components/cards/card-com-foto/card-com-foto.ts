import { Component, DestroyRef, Input, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Destination, WeatherForecast } from '../../../models/domain';
import { OpenMeteoService } from '../../../services/open-meteo-service';

@Component({
  imports: [DecimalPipe, RouterLink],
  selector: 'app-card-com-foto',
  styleUrl: './card-com-foto.css',
  templateUrl: './card-com-foto.html',
})
export class CardComFoto implements OnInit {
  @Input({ required: true }) destination!: Destination;

  protected readonly forecast = signal<WeatherForecast | null>(null);
  protected readonly loading = signal(true);
  protected readonly weatherUnavailable = signal(false);
  private readonly openMeteoService = inject(OpenMeteoService);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.openMeteoService
      .forecast(this.destination.latitude, this.destination.longitude)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (forecast) => {
          this.forecast.set(forecast);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.weatherUnavailable.set(true);
        },
      });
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

  protected get suitabilityLabel(): string {
    const currentDay = this.forecast()?.days[0];
    if (!currentDay) return 'Previsão indisponível';
    if (currentDay.weatherCode >= 95 || currentDay.rainProbability >= 70 || currentDay.windSpeed >= 60) {
      return 'Melhor ter cautela';
    }
    return currentDay.rainProbability < 40 && currentDay.windSpeed < 40
      ? 'Bom para explorar'
      : 'Confira a previsão';
  }
}
