import { Routes } from '@angular/router';
import { LandingPage } from './pages/landing-page/landing-page';
import { DashboardShell } from './pages/dashboard-shell/dashboard-shell';

export const routes: Routes = [
  {
    path: '',
    component: LandingPage,
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
  {
    path: 'verify-otp',
    loadComponent: () => import('./pages/verify-otp/verify-otp').then((m) => m.VerifyOtp),
  },
  {
    path: 'freelancerlogin',
    loadComponent: () =>
      import('./pages/freelancer-login/freelancer-login').then((m) => m.FreelancerLogin),
  },
  {
    path: 'freelancer-register',
    loadComponent: () =>
      import('./pages/freelancer-register/freelancer-register').then((m) => m.FreelancerRegister),
  },
  {
    path: 'workflow/:slug',
    loadComponent: () =>
      import('./pages/workflow-detail/workflow-detail').then((m) => m.WorkflowDetail),
  },
  {
    path: 'blog',
    loadComponent: () => import('./pages/blog/blog').then((m) => m.Blog),
  },
  {
    path: 'blog/:slug',
    loadComponent: () => import('./pages/blog/blog').then((m) => m.Blog),
  },
  {
    path: 'compare',
    redirectTo: 'compare/vsStudioNinja',
    pathMatch: 'full',
  },
  {
    path: 'compare/:slug',
    loadComponent: () =>
      import('./pages/comparison/comparison').then((m) => m.Comparison),
  },
  {
    path: 'vsstudioninja',
    redirectTo: 'compare/vsStudioNinja',
    pathMatch: 'full',
  },
  {
    path: 'vsrundown',
    redirectTo: 'compare/vsRundown',
    pathMatch: 'full',
  },
  {
    path: 'vsexcel',
    redirectTo: 'compare/vsExcel',
    pathMatch: 'full',
  },
  {
    path: 'comparisons',
    redirectTo: 'compare',
  },
  {
    path: 'terms-of-service',
    data: { policyKey: 'terms' },
    loadComponent: () =>
      import('./pages/legal-page/legal-page').then((m) => m.LegalPage),
  },
  {
    path: 'terms-and-conditions',
    redirectTo: 'terms-of-service',
  },
  {
    path: 'privacy-policy',
    data: { policyKey: 'privacy' },
    loadComponent: () =>
      import('./pages/legal-page/legal-page').then((m) => m.LegalPage),
  },
  {
    path: 'refund-cancellation-policy',
    data: { policyKey: 'refund' },
    loadComponent: () =>
      import('./pages/legal-page/legal-page').then((m) => m.LegalPage),
  },
  {
    path: '',
    component: DashboardShell,
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'services-packages',
        loadComponent: () =>
          import('./pages/services-packages/services-packages').then((m) => m.ServicesPackages),
      },
      {
        path: 'quotations',
        loadComponent: () => import('./pages/quotations/quotations').then((m) => m.Quotations),
      },
      {
        path: 'contracts',
        loadComponent: () => import('./pages/contracts/contracts').then((m) => m.Contracts),
      },
      {
        path: 'event-timeline',
        loadComponent: () =>
          import('./pages/event-timeline/event-timeline').then((m) => m.EventTimeline),
      },
      {
        path: 'task-management',
        loadComponent: () =>
          import('./pages/task-management/task-management').then((m) => m.TaskManagement),
      },
      {
        path: 'team-management',
        loadComponent: () =>
          import('./pages/team-management/team-management').then((m) => m.TeamManagement),
      },
      {
        path: 'attendance',
        loadComponent: () => import('./pages/attendance/attendance').then((m) => m.Attendance),
      },
      {
        path: 'leave-management',
        loadComponent: () =>
          import('./pages/leave-management/leave-management').then((m) => m.LeaveManagement),
      },
      {
        path: 'performance',
        loadComponent: () => import('./pages/performance/performance').then((m) => m.Performance),
      },
      {
        path: 'finance',
        loadComponent: () =>
          import('./pages/finance-overview/finance-overview').then((m) => m.FinanceOverview),
      },
      {
        path: 'payments',
        loadComponent: () => import('./pages/payments/payments').then((m) => m.Payments),
      },
      {
        path: 'invoices',
        loadComponent: () => import('./pages/invoices/invoices').then((m) => m.Invoices),
      },
      {
        path: 'expenses',
        loadComponent: () => import('./pages/expenses/expenses').then((m) => m.Expenses),
      },
      {
        path: 'budgets',
        loadComponent: () => import('./pages/budgets/budgets').then((m) => m.Budgets),
      },
      {
        path: 'clients',
        loadComponent: () => import('./pages/clients/clients').then((m) => m.Clients),
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./pages/user-management/user-management').then((m) => m.UserManagement),
      },
      {
        path: 'bookings',
        loadComponent: () => import('./pages/bookings/bookings').then((m) => m.Bookings),
      },
      {
        path: 'bookings/:id',
        loadComponent: () =>
          import('./pages/bookings/booking-detail/booking-detail').then((m) => m.BookingDetail),
      },
      {
        path: 'crew-assignments',
        loadComponent: () => import('./pages/crew-assign/crew-assign').then((m) => m.CrewAssign),
      },
      {
        path: 'marketplace',
        loadComponent: () => import('./pages/marketplace/marketplace').then((m) => m.Marketplace),
      },
      {
        path: 'storage',
        loadComponent: () => import('./pages/storage/storage').then((m) => m.Storage),
      },
      {
        path: 'gallery/:bookingId',
        loadComponent: () => import('./pages/gallery/gallery').then((m) => m.Gallery),
      },
      {
        path: 'delivery/:bookingId',
        loadComponent: () => import('./pages/delivery/delivery').then((m) => m.Delivery),
      },
      {
        path: 'equipment',
        loadComponent: () =>
          import('./pages/equipment-page/equipment-page').then((m) => m.Equipment),
      },
      {
        path: 'workflow-board',
        loadComponent: () =>
          import('./pages/workflow-board/workflow-board').then((m) => m.WorkflowBoard),
      },
      {
        path: 'production',
        loadComponent: () => import('./pages/production/production').then((m) => m.Production),
      },
      {
        path: 'settings',
        loadComponent: () => import('./pages/settings/settings').then((m) => m.Settings),
      },
    ],
  },
];
