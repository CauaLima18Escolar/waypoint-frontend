import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardComFoto } from '../../components/cards/card-com-foto/card-com-foto';
import { SearchBar } from '../../components/search-bar/search-bar';
import { DESTINATIONS } from '../../data/destinations';

@Component({
  imports: [RouterLink, CardComFoto, SearchBar],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home {
  protected readonly destinations = DESTINATIONS.slice(0, 3);
  protected readonly features = [
    { icon: '☼', title: 'Clima em tempo real', description: 'Temperatura e previsão local para você viajar bem preparado.' },
    { icon: '◉', title: 'Verificador do clima', description: 'Uma análise inteligente feita para o seu tipo de viagem.' },
    { icon: '✦', title: 'Inspiração selecionada', description: 'Lugares especiais para encontrar sua próxima aventura.' },
  ];
}
