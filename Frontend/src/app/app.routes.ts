import { Routes } from '@angular/router';
import { LandingPage } from './pages/landing-page/landing-page';
import { DashboardShell } from './pages/dashboard-shell/dashboard-shell';
import { featureAccessGuard } from './guards/feature-access.guard';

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
        path: 'feature-disabled',
        loadComponent: () =>
          import('./pages/feature-disabled/feature-disabled').then((m) => m.FeatureDisabled),
      },
      {
        path: 'services-packages',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'projects', businessFeature: 'packages', featureLabel: 'Services & Packages' },
        loadComponent: () =>
          import('./pages/services-packages/services-packages').then((m) => m.ServicesPackages),
      },
      {
        path: 'quotations',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'projects', featureLabel: 'Quotations' },
        loadComponent: () => import('./pages/quotations/quotations').then((m) => m.Quotations),
      },
      {
        path: 'contracts',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'projects', featureLabel: 'Contracts' },
        loadComponent: () => import('./pages/contracts/contracts').then((m) => m.Contracts),
      },
      {
        path: 'event-timeline',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'projects', featureLabel: 'Event Timeline' },
        loadComponent: () =>
          import('./pages/event-timeline/event-timeline').then((m) => m.EventTimeline),
      },
      {
        path: 'task-management',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'projects', featureLabel: 'Task Management' },
        loadComponent: () =>
          import('./pages/task-management/task-management').then((m) => m.TaskManagement),
      },
      {
        path: 'team-management',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'team', featureLabel: 'Team Management' },
        loadComponent: () =>
          import('./pages/team-management/team-management').then((m) => m.TeamManagement),
      },
      {
        path: 'attendance',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'team', featureLabel: 'Attendance' },
        loadComponent: () => import('./pages/attendance/attendance').then((m) => m.Attendance),
      },
      {
        path: 'leave-management',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'team', featureLabel: 'Leave Management' },
        loadComponent: () =>
          import('./pages/leave-management/leave-management').then((m) => m.LeaveManagement),
      },
      {
        path: 'performance',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'team', businessFeature: 'analytics', featureLabel: 'Performance' },
        loadComponent: () => import('./pages/performance/performance').then((m) => m.Performance),
      },
      {
        path: 'finance',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'finance', featureLabel: 'Finance Overview' },
        loadComponent: () =>
          import('./pages/finance-overview/finance-overview').then((m) => m.FinanceOverview),
      },
      {
        path: 'payments',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'finance', featureLabel: 'Payments' },
        loadComponent: () => import('./pages/payments/payments').then((m) => m.Payments),
      },
      {
        path: 'invoices',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'finance', featureLabel: 'Invoices' },
        loadComponent: () => import('./pages/invoices/invoices').then((m) => m.Invoices),
      },
      {
        path: 'expenses',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'finance', featureLabel: 'Expenses' },
        loadComponent: () => import('./pages/expenses/expenses').then((m) => m.Expenses),
      },
      {
        path: 'budgets',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'finance', featureLabel: 'Budgets' },
        loadComponent: () => import('./pages/budgets/budgets').then((m) => m.Budgets),
      },
      {
        path: 'vendor-payments',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'finance', featureLabel: 'Vendor Payments' },
        loadComponent: () =>
          import('./pages/vendor-payments/vendor-payments').then((m) => m.VendorPayments),
      },
      {
        path: 'refunds',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'finance', featureLabel: 'Refunds' },
        loadComponent: () => import('./pages/refunds/refunds').then((m) => m.Refunds),
      },
      {
        path: 'tax-reports',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'finance', featureLabel: 'Tax Reports' },
        loadComponent: () => import('./pages/tax-reports/tax-reports').then((m) => m.TaxReports),
      },
      {
        path: 'profitability',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'finance', featureLabel: 'Profitability' },
        loadComponent: () =>
          import('./pages/profitability/profitability').then((m) => m.Profitability),
      },
      {
        path: 'inbox',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'communication', featureLabel: 'Inbox' },
        loadComponent: () => import('./pages/inbox/inbox').then((m) => m.Inbox),
      },
      {
        path: 'templates',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'communication', featureLabel: 'Templates' },
        loadComponent: () => import('./pages/templates/templates').then((m) => m.Templates),
      },
      {
        path: 'automation',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'communication', featureLabel: 'Automation' },
        loadComponent: () => import('./pages/automation/automation').then((m) => m.Automation),
      },
      {
        path: 'documents',
        canActivate: [featureAccessGuard],
        data: {
          commonFeature: 'documents',
          section: 'Documents & Media',
          title: 'Documents',
          featureLabel: 'Documents',
        },
        loadComponent: () => import('./pages/coming-soon/coming-soon').then((m) => m.ComingSoon),
      },
      {
        path: 'media-storage',
        canActivate: [featureAccessGuard],
        data: {
          commonFeature: 'documents',
          section: 'Documents & Media',
          title: 'Media Storage',
          featureLabel: 'Media Storage',
        },
        loadComponent: () => import('./pages/coming-soon/coming-soon').then((m) => m.ComingSoon),
      },
      {
        path: 'reports',
        data: {
          section: 'Reports & Analytics',
          title: 'Reports & Analytics',
          featureLabel: 'Reports & Analytics',
        },
        loadComponent: () => import('./pages/coming-soon/coming-soon').then((m) => m.ComingSoon),
      },
      {
        path: 'workspace/:feature',
        loadComponent: () => import('./pages/coming-soon/coming-soon').then((m) => m.ComingSoon),
      },
      {
        path: 'clients',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'crm', featureLabel: 'CRM & Customers' },
        loadComponent: () => import('./pages/clients/clients').then((m) => m.Clients),
      },
      {
        path: 'users',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'team', featureLabel: 'User Management' },
        loadComponent: () =>
          import('./pages/user-management/user-management').then((m) => m.UserManagement),
      },
      {
        path: 'bookings',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'bookings', featureLabel: 'Bookings' },
        loadComponent: () => import('./pages/bookings/bookings').then((m) => m.Bookings),
      },
      {
        path: 'bookings/:id',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'bookings', featureLabel: 'Booking Details' },
        loadComponent: () =>
          import('./pages/bookings/booking-detail/booking-detail').then((m) => m.BookingDetail),
      },
      {
        path: 'crew-assignments',
        canActivate: [featureAccessGuard],
        data: { businessFeature: 'crew-assignment', featureLabel: 'Crew Assignment' },
        loadComponent: () => import('./pages/crew-assign/crew-assign').then((m) => m.CrewAssign),
      },
      {
        path: 'marketplace',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'finance', featureLabel: 'Marketplace' },
        loadComponent: () => import('./pages/marketplace/marketplace').then((m) => m.Marketplace),
      },
      {
        path: 'storage',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'documents', featureLabel: 'Media Storage' },
        loadComponent: () => import('./pages/storage/storage').then((m) => m.Storage),
      },
      {
        path: 'gallery/:bookingId',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'documents', featureLabel: 'Gallery' },
        loadComponent: () => import('./pages/gallery/gallery').then((m) => m.Gallery),
      },
      {
        path: 'delivery/:bookingId',
        canActivate: [featureAccessGuard],
        data: { commonFeature: 'documents', featureLabel: 'Delivery' },
        loadComponent: () => import('./pages/delivery/delivery').then((m) => m.Delivery),
      },
      {
        path: 'equipment',
        canActivate: [featureAccessGuard],
        data: { businessFeature: 'gear-management', featureLabel: 'Gear Management' },
        loadComponent: () =>
          import('./pages/equipment-page/equipment-page').then((m) => m.Equipment),
      },
      {
        path: 'workflow-board',
        canActivate: [featureAccessGuard],
        data: { businessFeature: 'album-design', featureLabel: 'Workflow Board' },
        loadComponent: () =>
          import('./pages/workflow-board/workflow-board').then((m) => m.WorkflowBoard),
      },
      {
        path: 'production',
        canActivate: [featureAccessGuard],
        data: { businessFeature: 'editing-workflow', featureLabel: 'Editing Workflow' },
        loadComponent: () => import('./pages/production/production').then((m) => m.Production),
      },
      {
        path: 'settings',
        loadComponent: () => import('./pages/settings/settings').then((m) => m.Settings),
      },
    ],
  },
  
];
