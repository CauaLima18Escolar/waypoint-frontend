import { Component, Input } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-card-atividade',
  styleUrl: './card-atividade.css',
  templateUrl: './card-atividade.html',
})
export class CardAtividade {
  @Input({ required: true }) attractions: string[] = [];
}
