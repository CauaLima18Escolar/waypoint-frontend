import { Component, Input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ForecastDay } from '../../../models/domain';

@Component({
  imports: [DecimalPipe],
  selector: 'app-tempo-semana',
  styleUrl: './tempo-semana.css',
  templateUrl: './tempo-semana.html',
})
export class TempoSemana {
  @Input({ required: true }) days: ForecastDay[] = [];

  protected dayName(date: string): string {
    const [year, month, day] = date.split('-').map(Number);
    return new Date(year ?? 0, (month ?? 1) - 1, day ?? 1).toLocaleDateString('pt-BR', {
      weekday: 'short',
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
}
