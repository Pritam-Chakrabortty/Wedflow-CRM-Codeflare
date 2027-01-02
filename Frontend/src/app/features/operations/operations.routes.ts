import { Routes } from '@angular/router';

export const operationsRoutes: Routes = [
  {
    path: 'projects',
    loadComponent: () => import('./projects/projects').then((m) => m.ProjectsPage),
  },
  {
    path: 'projects/:id',
    loadComponent: () => import('./project-detail/project-detail').then((m) => m.ProjectDetailPage),
  },
  {
    path: 'bookings',
    loadComponent: () => import('./bookings/bookings').then((m) => m.BookingsPage),
  },
  {
    path: 'bookings/:id',
    loadComponent: () => import('./booking-detail/booking-detail').then((m) => m.BookingDetailPage),
  },
  {
    path: 'services',
    loadComponent: () => import('./services/services').then((m) => m.ServicesPage),
  },
  {
    path: 'quotations/new',
    loadComponent: () => import('./quotation-builder/quotation-builder').then((m) => m.QuotationBuilderPage),
  },
  {
    path: 'quotations',
    loadComponent: () => import('./quotations/quotations').then((m) => m.QuotationsPage),
  },
  {
    path: 'contracts',
    loadComponent: () => import('./contracts/contracts').then((m) => m.ContractsPage),
  },
  {
    path: 'timeline',
    loadComponent: () => import('./timeline/timeline').then((m) => m.TimelinePage),
  },
];
