import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { SearchBar } from '../../search-bar/search-bar';

@Component({
  imports: [RouterLink, RouterLinkActive, SearchBar],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
  protected menuOpen = false;
}
