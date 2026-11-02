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
    path: 'auth',
    loadComponent: () => import('./pages/auth/auth').then((p) => p.Auth),
    children: [
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full',
      },
      {
        path: 'login',
        loadComponent: () => import('./pages/auth/login/login').then((p) => p.Login),
      },
      {
        path: 'register',
        loadComponent: () => import('./pages/auth/register/register').then((p) => p.Register),
      },
      {
        path: 'verify-email',
        loadComponent: () =>
          import('./pages/auth/verify-email/verify-email').then((p) => p.VerifyEmail),
      },
    ],
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((p) => p.NotFound),
  },
];
