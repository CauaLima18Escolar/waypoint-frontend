import { Component } from '@angular/core';
import { CardComFoto } from '../../components/cards/card-com-foto/card-com-foto';
import { DESTINATIONS } from '../../data/destinations';

@Component({
  imports: [CardComFoto],
  selector: 'app-destinos',
  styleUrl: './destinos.css',
  templateUrl: './destinos.html',
})
export class Destinos {
  protected readonly destinations = DESTINATIONS;
}
