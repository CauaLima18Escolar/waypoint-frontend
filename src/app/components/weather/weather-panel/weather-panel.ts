import { Component, Input, signal } from '@angular/core';
import { ForecastDay, TripType } from '../../../models/domain';
import { assessTrip, bestTravelDay, TRIP_TYPES } from '../../../lib/trip';
import { TempoSemana } from '../tempo-semana/tempo-semana';

@Component({
  imports: [TempoSemana],
  selector: 'app-weather-panel',
  styleUrl: './weather-panel.css',
  templateUrl: './weather-panel.html',
})
export class WeatherPanel {
  @Input({ required: true }) days: ForecastDay[] = [];

  protected readonly tripTypes = TRIP_TYPES;
  protected readonly selectedTrip = signal<TripType>('city-tour');

  protected assessment(day: ForecastDay) {
    return assessTrip(day, this.selectedTrip());
  }

  protected get bestDay(): ForecastDay | null {
    return bestTravelDay(this.days, this.selectedTrip());
  }

  protected get verdict(): { title: string; detail: string; style: string } {
    const assessment = this.days[0] ? this.assessment(this.days[0]) : null;
    if (!assessment) {
      return { title: 'Previsão indisponível', detail: 'Tente novamente mais tarde.', style: 'verdict-caution' };
    }
    if (assessment.suitability === 'good') {
      return { title: 'Bom para viajar', detail: 'As condições favorecem seus planos ao ar livre.', style: 'verdict-good' };
    }
    if (assessment.suitability === 'avoid') {
      return { title: 'Não recomendado', detail: 'Considere outra data ou planeje uma alternativa coberta.', style: 'verdict-avoid' };
    }
    return { title: 'Viaje com cautela', detail: 'Confira as condições e adapte seus planos.', style: 'verdict-caution' };
  }

  protected tripLabel(type: TripType): string {
    return this.tripTypes.find((trip) => trip.id === type)?.label ?? '';
  }

  protected dayLabel(day: ForecastDay): string {
    const [year, month, date] = day.date.split('-').map(Number);
    return new Date(year ?? 0, (month ?? 1) - 1, date ?? 1).toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  }
}
