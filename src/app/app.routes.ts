import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home').then((p) => p.Home) },
  { path: 'about-us', loadComponent: () => import('./pages/about/about').then((p) => p.About) },
  { path: 'shop', loadComponent: () => import('./pages/shop/shop').then((p) => p.Shop) },
  {
    path: 'product-details/:id',
    loadComponent: () =>
      import('./pages/product-details/product-details').then((p) => p.ProductDetails),
  },
  {
    path: 'favorites',
    loadComponent: () => import('./pages/favorites/favorites').then((p) => p.Favorites),
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((p) => p.NotFound),
  },
];
