import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { OpenMeteoService } from './services/open-meteo-service';
import { WikipediaService } from './services/wikipedia-service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('WaypointFrontend');
  private openMeteoService = inject(OpenMeteoService);
  private wikiService = inject(WikipediaService);

  constructor() {
    this.openMeteoService.getForecast("São José de Mipibu").subscribe({
      next(response) {
        console.log(response);
      },
      error(err) {
        console.error(err);
      }
    });

    this.wikiService.getCitySummary("São José de Mipibu").subscribe({
      next(response) {
        console.log(response.extract);
      },
      error(err) {
        console.error(err);
      }
    });
  }
}
