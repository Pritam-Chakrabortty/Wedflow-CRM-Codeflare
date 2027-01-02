import { Routes } from '@angular/router';
import { guestGuard } from '../../core/guards/auth.guards';

export const authRoutes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'login',
        canActivate: [guestGuard],
        loadComponent: () => import('./login/login').then((m) => m.LoginPage),
      },
      {
        path: 'register',
        canActivate: [guestGuard],
        loadComponent: () => import('./register/register').then((m) => m.RegisterPage),
      },
      {
        path: 'forgot-password',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('./forgot-password/forgot-password').then((m) => m.ForgotPasswordPage),
      },
      {
        path: 'verify',
        canActivate: [guestGuard],
        loadComponent: () =>
          import('./verify-email/verify-email').then((m) => m.VerifyEmailPage),
      },
      { path: '', pathMatch: 'full', redirectTo: 'login' },
    ],
  },
];
