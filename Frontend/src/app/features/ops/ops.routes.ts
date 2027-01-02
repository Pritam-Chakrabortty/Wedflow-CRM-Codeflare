import { Routes } from '@angular/router';
import { EntityPageComponent } from './entity-page';

/**
 * Phase 5 routes — Finance, Team & Communication.
 * `entity` route data binds to EntityPageComponent's input.
 */
export const opsRoutes: Routes = [
  /* Finance */
  {
    path: 'finance',
    loadComponent: () => import('../finance/finance-dashboard').then((m) => m.FinanceDashboardComponent),
  },
  { path: 'payments', component: EntityPageComponent, data: { entity: 'payments' } },
  { path: 'invoices', component: EntityPageComponent, data: { entity: 'invoices' } },
  { path: 'expenses', component: EntityPageComponent, data: { entity: 'expenses' } },
  { path: 'budgets', component: EntityPageComponent, data: { entity: 'budgets' } },
  { path: 'vendor-payments', component: EntityPageComponent, data: { entity: 'vendor-payments' } },
  { path: 'refunds', component: EntityPageComponent, data: { entity: 'refunds' } },
  {
    path: 'tax-reports',
    loadComponent: () => import('../finance/tax-reports').then((m) => m.TaxReportsComponent),
  },
  {
    path: 'profitability',
    loadComponent: () => import('../finance/profitability').then((m) => m.ProfitabilityComponent),
  },

  /* Team */
  {
    path: 'team',
    loadComponent: () => import('../team/team-page').then((m) => m.TeamPageComponent),
  },
  { path: 'attendance', component: EntityPageComponent, data: { entity: 'attendance' } },
  { path: 'leave', component: EntityPageComponent, data: { entity: 'leave-requests' } },
  { path: 'tasks', component: EntityPageComponent, data: { entity: 'tasks' } },
  {
    path: 'performance',
    loadComponent: () => import('../team/performance').then((m) => m.PerformanceComponent),
  },

  /* Communication */
  {
    path: 'communication',
    loadComponent: () => import('../communication/inbox').then((m) => m.InboxComponent),
  },
  { path: 'communication/templates', component: EntityPageComponent, data: { entity: 'templates' } },
  { path: 'communication/automation', component: EntityPageComponent, data: { entity: 'automation-rules' } },
];
