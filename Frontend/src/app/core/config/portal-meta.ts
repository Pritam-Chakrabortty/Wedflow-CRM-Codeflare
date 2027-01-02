import type { TableColumn } from '../../shared/components/data-table/data-table';

export type PortalType = 'client' | 'freelancer' | 'vendor';
export type PortalPageKind = 'table' | 'gallery' | 'profile' | 'updates';

export interface PortalPageDef {
  /** Route path under /portal/:type/ */
  path: string;
  label: string;
  title: string;
  subtitle: string;
  kind?: PortalPageKind;
  /** Entity key in WorkspaceDataService. */
  entity?: string;
  columns?: TableColumn[];
  /** Show approve/reject row actions that update the 'status' field. */
  approvals?: boolean;
}

export interface PortalDef {
  type: PortalType;
  label: string;
  persona: string;
  personaRole: string;
  accent: string;
  /** Entity powering the overview dashboard. */
  overviewEntity?: string;
  pages: PortalPageDef[];
}

const col = (key: string, label: string, extra?: Partial<TableColumn>): TableColumn => ({ key, label, ...extra });
const badge = (key: string, label: string, extra?: Partial<TableColumn>): TableColumn =>
  col(key, label, {
    type: 'badge',
    badgeClass: (r) => {
      const v = String(r[key] ?? '');
      if (['confirmed', 'approved', 'paid', 'active', 'delivered', 'available', 'completed', 'accepted'].includes(v)) return 'wf-badge--success';
      if (['pending', 'sent', 'new', 'tentative', 'in-progress', 'draft', 'review'].includes(v)) return 'wf-badge--warning';
      if (['overdue', 'rejected', 'cancelled', 'failed'].includes(v)) return 'wf-badge--danger';
      return 'wf-badge--neutral';
    },
    ...extra,
  });
const date = (key: string, label: string): TableColumn => col(key, label, { type: 'date' });
const money = (key: string, label: string): TableColumn => col(key, label, { type: 'currency' });

export const PORTALS: Record<PortalType, PortalDef> = {
  client: {
    type: 'client',
    label: 'Client Portal',
    persona: 'Nora Al-Farsi',
    personaRole: 'Bride · Palace Wedding',
    accent: '#7d8f69',
    pages: [
      { path: 'overview', label: 'Overview', title: 'Your dashboard', subtitle: 'Bookings, invoices and project updates at a glance', kind: 'table', entity: 'client-updates', columns: [date('date', 'Date'), col('title', 'Update'), col('body', 'Details'), badge('type', 'Type')] },
      { path: 'bookings', label: 'My Bookings', title: 'My bookings', subtitle: 'Your confirmed and upcoming events', entity: 'client-bookings', columns: [col('ref', 'Ref'), col('event', 'Event'), date('date', 'Date'), col('time', 'Time'), col('venue', 'Venue'), col('package', 'Package'), badge('status', 'Status')] },
      { path: 'invoices', label: 'Invoices & Payments', title: 'Invoices & payments', subtitle: 'Billing history and payment status', entity: 'client-invoices', columns: [col('ref', 'Invoice'), col('event', 'Event'), date('issued', 'Issued'), date('due', 'Due'), money('amount', 'Amount'), badge('status', 'Status')] },
      { path: 'payments', label: 'Payments', title: 'Payment history', subtitle: 'All payments made or scheduled', entity: 'client-payments', columns: [col('ref', 'Ref'), col('invoice', 'Invoice'), money('amount', 'Amount'), col('method', 'Method'), date('date', 'Date'), badge('status', 'Status')] },
      { path: 'updates', label: 'Project Updates', title: 'Project updates', subtitle: 'Latest news from your planning team', kind: 'updates', entity: 'client-updates', columns: [date('date', 'Date'), col('title', 'Update'), col('body', 'Details'), badge('type', 'Type')] },
      { path: 'galleries', label: 'Galleries', title: 'Photo galleries', subtitle: 'Review and download your galleries', kind: 'gallery', entity: 'client-galleries' },
      { path: 'approvals', label: 'Approvals', title: 'Approvals', subtitle: 'Review and approve items from your team', entity: 'client-approvals', approvals: true, columns: [col('title', 'Item'), col('type', 'Type'), money('amount', 'Charge'), date('requestedAt', 'Requested'), badge('status', 'Status')] },
      { path: 'deliveries', label: 'Deliveries', title: 'Deliveries', subtitle: 'Final files and downloads', entity: 'client-deliverables', columns: [col('name', 'File'), col('project', 'Project'), col('size', 'Size'), date('deliveredAt', 'Delivered'), badge('status', 'Status')] },
    ],
  },

  freelancer: {
    type: 'freelancer',
    label: 'Freelancer Portal',
    persona: 'Omar Farouk',
    personaRole: 'Videographer',
    accent: '#8fa3c8',
    pages: [
      { path: 'profile', label: 'Profile', title: 'My profile', subtitle: 'Your public profile and availability', kind: 'profile', entity: 'freelancer-profile' },
      { path: 'projects', label: 'Assigned Projects', title: 'Assigned projects', subtitle: 'Projects you are booked on', entity: 'freelancer-schedule', columns: [col('event', 'Event'), date('date', 'Date'), col('role', 'Your role'), col('callTime', 'Call time'), badge('status', 'Status')] },
      { path: 'requests', label: 'Work Requests', title: 'Work requests', subtitle: 'New booking requests — accept or decline', entity: 'freelancer-requests', approvals: true, columns: [col('client', 'Client'), col('type', 'Type'), date('date', 'Date'), money('budget', 'Budget'), col('message', 'Brief'), badge('status', 'Status')] },
      { path: 'schedule', label: 'Schedule', title: 'My schedule', subtitle: 'Upcoming shoots and call times', entity: 'freelancer-schedule', columns: [date('date', 'Date'), col('event', 'Event'), col('role', 'Role'), col('callTime', 'Call time'), badge('status', 'Status')] },
      { path: 'tasks', label: 'Tasks', title: 'My tasks', subtitle: 'Editing and delivery tasks', entity: 'tasks', columns: [col('title', 'Task'), col('project', 'Project'), date('dueDate', 'Due'), col('priority', 'Priority'), badge('status', 'Status')] },
      { path: 'payments', label: 'Payments', title: 'My payments', subtitle: 'Milestones and payouts', entity: 'freelancer-payments', columns: [col('project', 'Project'), col('period', 'Milestone'), money('amount', 'Amount'), date('dueDate', 'Due'), badge('status', 'Status')] },
    ],
  },

  vendor: {
    type: 'vendor',
    label: 'Vendor Portal',
    persona: 'City Walk Events',
    personaRole: 'AV & Production Vendor',
    accent: '#c9a86a',
    pages: [
      { path: 'orders', label: 'Orders', title: 'Orders', subtitle: 'Event orders and fulfilment status', entity: 'vendor-orders', columns: [col('event', 'Event'), col('items', 'Items'), date('date', 'Event date'), money('total', 'Total'), badge('status', 'Status')] },
      { path: 'assignments', label: 'Assignments', title: 'Event assignments', subtitle: 'Where your team is booked', entity: 'vendor-assignments', columns: [col('event', 'Event'), col('role', 'Your role'), date('date', 'Date'), col('callTime', 'Call time'), badge('status', 'Status')] },
      { path: 'contracts', label: 'Contracts', title: 'Contracts', subtitle: 'Agreements and signing status', entity: 'vendor-contracts', columns: [col('ref', 'Ref'), col('title', 'Contract'), date('signedAt', 'Signed'), badge('status', 'Status')] },
      { path: 'schedule', label: 'Schedule', title: 'Load-in schedule', subtitle: 'Call times, load-in and strike', entity: 'vendor-schedule', columns: [col('event', 'Event'), col('loadIn', 'Load-in'), col('strike', 'Strike'), badge('status', 'Status')] },
      { path: 'quotations', label: 'Quotations', title: 'Quotations', subtitle: 'Quotes you have submitted', entity: 'vendor-quotations', columns: [col('ref', 'Ref'), col('client', 'Client'), col('event', 'Event'), money('total', 'Total'), date('submittedAt', 'Submitted'), badge('status', 'Status')] },
      { path: 'payments', label: 'Payments', title: 'Payment status', subtitle: 'Payouts from WedFlow clients', entity: 'vendor-payouts', columns: [col('order', 'Order'), col('event', 'Event'), money('amount', 'Amount'), date('paidAt', 'Paid'), badge('status', 'Status')] },
    ],
  },
};

export const PORTAL_LIST = Object.values(PORTALS);
