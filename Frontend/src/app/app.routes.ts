import { Routes } from '@angular/router';
import { LandingPage } from './pages/landing-page/landing-page';
import { appGuard } from './core/guards/auth.guards';
import { PlaceholderPage } from './shared/components/placeholder-page/placeholder-page';
import { ALL_NAV_ITEMS, BUSINESS_MODULES, NAV_SECTIONS } from './core/navigation/nav.config';

/** section label lookup for placeholder page headers */
const SECTION_LABELS = new Map<string, string>();
for (const section of NAV_SECTIONS) {
  for (const item of section.items) SECTION_LABELS.set(item.id, section.label);
}
for (const [category, items] of Object.entries(BUSINESS_MODULES)) {
  for (const item of items) SECTION_LABELS.set(item.id, category);
}

const placeholderRoutes: Routes = [...ALL_NAV_ITEMS, ...Object.values(BUSINESS_MODULES).flat()]
  .filter((item) => item.id !== 'dashboard')
  .map((item) => ({
    path: item.route.replace(/^\//, ''),
    component: PlaceholderPage,
    data: {
      title: item.label,
      section: SECTION_LABELS.get(item.id) ?? 'WedFlow',
    },
  }));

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
    canActivate: [appGuard],
    loadComponent: () => import('./layout/shell/shell').then((m) => m.Shell),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard').then((m) => m.DashboardPage),
      },
      {
        path: 'settings/business-features',
        loadComponent: () =>
          import('./features/settings/business-feature-management').then(
            (m) => m.BusinessFeatureManagementPage,
          ),
      },
      {
        path: 'feature-disabled',
        loadComponent: () =>
          import('./shared/components/feature-disabled/feature-disabled').then(
            (m) => m.FeatureDisabledPage,
          ),
      },
      {
        path: 'ai',
        loadComponent: () => import('./features/ai/ai-chat').then((m) => m.AiChatComponent),
      },
      {
        path: 'calendar',
        loadComponent: () => import('./features/calendar/calendar').then((m) => m.CalendarPage),
      },
      {
        path: '',
        loadChildren: () => import('./features/crm/crm.routes').then((m) => m.crmRoutes),
      },
      {
        path: '',
        loadChildren: () =>
          import('./features/operations/operations.routes').then((m) => m.operationsRoutes),
      },
      {
        path: '',
        loadChildren: () =>
          import('./features/workspace/workspace.routes').then((m) => m.workspaceRoutes),
      },
      {
        path: '',
        loadChildren: () => import('./features/ops/ops.routes').then((m) => m.opsRoutes),
      },
      {
        path: 'services',
        loadComponent: () =>
          import('./pages/services-packages/services-packages').then((m) => m.ServicesPackages),
      },
      {
        path: 'quotations',
        loadComponent: () =>
          import('./pages/quotations/quotations').then((m) => m.Quotations),
      },
      {
        path: 'contracts',
        loadComponent: () =>
          import('./pages/contracts/contracts').then((m) => m.Contracts),
      },
      {
        path: 'timeline',
        loadComponent: () =>
          import('./pages/event-timeline/event-timeline').then((m) => m.EventTimeline),
      },
      {
        path: 'tasks',
        loadComponent: () =>
          import('./pages/task-management/task-management').then((m) => m.TaskManagement),
      },
      {
        path: 'team',
        loadComponent: () =>
          import('./pages/team-management/team-management').then((m) => m.TeamManagement),
      },
      {
        path: 'attendance',
        loadComponent: () =>
          import('./pages/attendance/attendance').then((m) => m.Attendance),
      },
      {
        path: 'leave',
        loadComponent: () =>
          import('./pages/leave-management/leave-management').then((m) => m.LeaveManagement),
      },
      {
        path: 'performance',
        loadComponent: () =>
          import('./pages/performance/performance').then((m) => m.Performance),
      },
      {
        path: 'finance',
        loadComponent: () =>
          import('./pages/finance-overview/finance-overview').then((m) => m.FinanceOverview),
      },
      {
        path: 'payments',
        loadComponent: () =>
          import('./pages/payments/payments').then((m) => m.Payments),
      },
      {
        path: 'invoices',
        loadComponent: () =>
          import('./pages/invoices/invoices').then((m) => m.Invoices),
      },
      {
        path: 'expenses',
        loadComponent: () =>
          import('./pages/expenses/expenses').then((m) => m.Expenses),
      },
      {
        path: 'budgets',
        loadComponent: () =>
          import('./pages/budgets/budgets').then((m) => m.Budgets),
      },
      {
        path: 'vendor-payments',
        loadComponent: () =>
          import('./pages/vendor-payments/vendor-payments').then((m) => m.VendorPayments),
      },
      {
        path: 'refunds',
        loadComponent: () =>
          import('./pages/refunds/refunds').then((m) => m.Refunds),
      },
      {
        path: 'tax-reports',
        loadComponent: () =>
          import('./pages/tax-reports/tax-reports').then((m) => m.TaxReports),
      },
      {
        path: 'profitability',
        loadComponent: () =>
          import('./pages/profitability/profitability').then((m) => m.Profitability),
      },
      {
        path: 'communication',
        loadComponent: () =>
          import('./pages/inbox/inbox').then((m) => m.Inbox),
      },
      {
        path: 'communication/templates',
        loadComponent: () =>
          import('./pages/templates/templates').then((m) => m.Templates),
      },
      {
        path: 'communication/automation',
        loadComponent: () =>
          import('./pages/automation/automation').then((m) => m.Automation),
      },
      {
        path: 'media',
        loadComponent: () =>
          import('./pages/storage/storage').then((m) => m.Storage),
      },
      ...placeholderRoutes,
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
