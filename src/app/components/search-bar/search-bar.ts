import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  imports: [FormsModule],
  selector: 'app-search-bar',
  styleUrl: './search-bar.css',
  templateUrl: './search-bar.html',
})
export class SearchBar {
  @Input() inputId = 'destination-search';
  protected query = '';

  constructor(private readonly router: Router) {}

  protected search(): void {
    const city = this.query.trim();
    if (!city) return;
    void this.router.navigate(['/destino', city.toLocaleLowerCase().replace(/\s+/g, '-')]);
    this.query = '';
  }
}
