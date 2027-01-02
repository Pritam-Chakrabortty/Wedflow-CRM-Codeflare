import { Routes } from '@angular/router';

export const crmRoutes: Routes = [
  {
    path: 'customers',
    loadComponent: () => import('./clients/clients').then((m) => m.ClientsPage),
  },
  {
    path: 'customers/:id',
    loadComponent: () => import('./customer-profile/customer-profile').then((m) => m.CustomerProfilePage),
  },
  {
    path: 'leads',
    loadComponent: () => import('./leads/leads').then((m) => m.LeadsPage),
  },
  {
    path: 'contacts',
    loadComponent: () => import('./contacts/contacts').then((m) => m.ContactsPage),
  },
  {
    path: 'follow-ups',
    loadComponent: () => import('./follow-ups/follow-ups').then((m) => m.FollowUpsPage),
  },
  {
    path: 'customer-history',
    loadComponent: () => import('./customer-history/customer-history').then((m) => m.CustomerHistoryPage),
  },
];
