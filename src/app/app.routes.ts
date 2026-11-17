import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';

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
    path: 'auth',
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
      {
        path: 'forgot-password',
        loadComponent: () =>
          import('./pages/auth/forgot-password/forgot-password').then((p) => p.ForgotPassword),
      },
      {
        path: 'reset-password',
        loadComponent: () =>
          import('./pages/auth/reset-password/reset-password').then((p) => p.ResetPassword),
      },
    ],
  },
  {
    path: 'favorites',
    loadComponent: () => import('./pages/favorites/favorites').then((p) => p.Favorites),
    canActivate: [authGuard],
  },
  {
    path: 'cart',
    loadComponent: () => import('./pages/cart/cart').then((p) => p.Cart),
    canActivate: [authGuard],
  },
  {
    path: 'profile',
    loadComponent: () => import('./pages/profile/profile').then((p) => p.Profile),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/profile/personal-info/personal-info').then((p) => p.PersonalInfo),
      },
      {
        path: 'password',
        loadComponent: () => import('./pages/profile/password/password').then((p) => p.Password),
      },
      {
        path: 'settings',
        loadComponent: () => import('./pages/profile/settings/settings').then((p) => p.Settings),
      },
    ],
    canActivate: [authGuard],
  },

  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((p) => p.NotFound),
  },
];
