import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./page/home/home').then((module) => module.Home),
    title: 'Waypoint — Sua próxima aventura começa aqui',
  },
  {
    path: 'destinos',
    loadComponent: () => import('./page/destinos/destinos').then((module) => module.Destinos),
    title: 'Destinos — Waypoint',
  },
  {
    path: 'destino/:slug',
    loadComponent: () => import('./page/destino/destino').then((module) => module.Destino),
    title: 'Detalhes do destino — Waypoint',
  },
  {
    path: 'sobre',
    loadComponent: () => import('./page/sobre-nos/sobre-nos').then((module) => module.SobreNos),
    title: 'Sobre nós — Waypoint',
  },
  {
    path: '**',
    loadComponent: () => import('./page/not-found/not-found').then((module) => module.NotFound),
    title: 'Página não encontrada — Waypoint',
  },
];
