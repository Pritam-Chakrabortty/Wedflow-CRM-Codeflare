import { Routes } from '@angular/router';
import { onboardingGuard } from '../../core/guards/auth.guards';

export const onboardingRoutes: Routes = [
  {
    path: '',
    canActivate: [onboardingGuard],
    loadComponent: () =>
      import('./onboarding-shell').then((m) => m.OnboardingShell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'org-setup' },
      {
        path: 'org-setup',
        loadComponent: () => import('./org-setup/org-setup').then((m) => m.OrgSetupPage),
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./category-select/category-select').then((m) => m.CategorySelectPage),
      },
      {
        path: 'units',
        loadComponent: () => import('./unit-setup/unit-setup').then((m) => m.UnitSetupPage),
      },
      {
        path: 'modules',
        loadComponent: () =>
          import('./module-select/module-select').then((m) => m.ModuleSelectPage),
      },
      {
        path: 'team',
        loadComponent: () => import('./team-invite/team-invite').then((m) => m.TeamInvitePage),
      },
      {
        path: 'complete',
        loadComponent: () =>
          import('./setup-complete/setup-complete').then((m) => m.SetupCompletePage),
      },
    ],
  },
];
