import type { LucideIconData } from '@lucide/angular';
import {
  LucideBanknote,
  LucideCalendarCheck,
  LucideCamera,
  LucideClapperboard,
  LucideFilm,
  LucideFolderKanban,
  LucideGem,
  LucideImages,
  LucideLamp,
  LucideLandmark,
  LucideListChecks,
  LucidePackage,
  LucidePackageCheck,
  LucideSend,
  LucideTruck,
  LucideUsers,
  LucideWallet,
  LucideWrench,
} from '@lucide/angular';
import type { BusinessCategory } from '../navigation/nav.config';
import type { TableColumn } from '../../shared/components/data-table/data-table';

/* ============================ Types ============================ */

export interface FieldDef {
  key: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'select' | 'textarea' | 'checkbox';
  options?: { value: string; label: string }[];
  required?: boolean;
  placeholder?: string;
}

export interface StageDef {
  id: string;
  label: string;
  color: string;
}

export interface FilterDef {
  key: string;
  label: string;
  options: { value: string; label: string }[];
}

export interface ModuleDef {
  id: string;
  label: string;
  icon: LucideIconData;
  /** Route path under the category prefix, e.g. 'events' → /planner/events */
  path: string;
  entity: string;
  kind: 'table' | 'board';
  columns: TableColumn[];
  fields: FieldDef[];
  stages?: StageDef[];
  filters?: FilterDef[];
  boardCard?: { title: string; subtitle?: string; meta?: string };
}

export interface KpiDef {
  label: string;
  value: string;
  icon: LucideIconData;
  delta: number;
  deltaLabel: string;
}

export interface ChartDef {
  type: 'line' | 'bar' | 'doughnut';
  title: string;
  labels: string[];
  data: number[];
  dataLabel: string;
  colors?: string[];
}

export interface PreviewTableDef {
  title: string;
  entity: string;
  columns: TableColumn[];
  limit?: number;
  linkTo?: string;
}

export interface DashboardDef {
  subtitle: string;
  kpis: KpiDef[];
  chart: ChartDef;
  secondaryChart?: ChartDef;
  previews: PreviewTableDef[];
  aiText: string;
  /** Special category widget rendered on the dashboard. */
  widget?: 'budget' | 'availability' | 'occupancy' | 'pipeline' | 'none';
}

export interface WorkspaceDef {
  category: BusinessCategory;
  /** URL prefix: /planner, /video, /production, /studio, /rental, /venue */
  routePrefix: string;
  label: string;
  icon: LucideIconData;
  accent: string;
  dashboard: DashboardDef;
  modules: ModuleDef[];
}

/* ============================ Helpers ============================ */

const badge = (fn: (v: string) => string) => fn;

const STATUS_COLORS: Record<string, string> = {
  available: 'var(--wf-success)',
  confirmed: 'var(--wf-success)',
  completed: 'var(--wf-info)',
  delivered: 'var(--wf-info)',
  approved: 'var(--wf-sage)',
  'in-progress': 'var(--wf-info)',
  scheduled: 'var(--wf-info)',
  live: 'var(--wf-success)',
  dispatched: 'var(--wf-warning)',
  'on-hold': 'var(--wf-warning)',
  pending: 'var(--wf-warning)',
  requested: 'var(--wf-warning)',
  'site-visit': 'var(--wf-warning)',
  proposal: 'var(--wf-warning)',
  inquiry: 'var(--wf-neutral, var(--wf-ink-muted))',
  draft: 'var(--wf-neutral, var(--wf-ink-muted))',
  planning: 'var(--wf-info)',
  design: 'var(--wf-champagne)',
  prep: 'var(--wf-info)',
  intake: 'var(--wf-neutral, var(--wf-ink-muted))',
  build: 'var(--wf-warning)',
  shooting: 'var(--wf-warning)',
  editing: 'var(--wf-champagne)',
  review: 'var(--wf-champagne)',
  selection: 'var(--wf-champagne)',
  upload: 'var(--wf-info)',
  processing: 'var(--wf-info)',
  qc: 'var(--wf-warning)',
  out: 'var(--wf-warning)',
  returned: 'var(--wf-success)',
  'pre-prod': 'var(--wf-info)',
  executed: 'var(--wf-success)',
  'inquiry-stage': 'var(--wf-neutral, var(--wf-ink-muted))',
  declined: 'var(--wf-danger)',
  cancelled: 'var(--wf-danger)',
  lost: 'var(--wf-danger)',
  maintenance: 'var(--wf-danger)',
  damaged: 'var(--wf-danger)',
  expired: 'var(--wf-danger)',
};

function statusBadgeClass(value: unknown): string {
  const v = String(value ?? '');
  if (['available', 'confirmed', 'completed', 'delivered', 'approved', 'returned', 'live', 'executed'].includes(v)) return 'wf-badge--success';
  if (['pending', 'requested', 'scheduled', 'draft', 'inquiry', 'tentative', 'site-visit', 'proposal', 'out', 'build', 'shooting', 'on-hold'].includes(v)) return 'wf-badge--warning';
  if (['in-progress', 'editing', 'review', 'selection', 'upload', 'processing', 'planning', 'prep', 'design', 'pre-prod', 'intake', 'dispatched', 'qc'].includes(v)) return 'wf-badge--info';
  if (['declined', 'cancelled', 'lost', 'maintenance', 'damaged', 'expired'].includes(v)) return 'wf-badge--danger';
  return 'wf-badge--neutral';
}

const col = (key: string, label: string, extra?: Partial<TableColumn>): TableColumn => ({ key, label, ...extra });
const badgeCol = (key: string, label: string, extra?: Partial<TableColumn>): TableColumn =>
  col(key, label, { type: 'badge', badgeClass: (r) => statusBadgeClass(r[key]), ...extra });
const money = (key: string, label: string): TableColumn => col(key, label, { type: 'currency' });
const date = (key: string, label: string): TableColumn => col(key, label, { type: 'date' });
const num = (key: string, label: string): TableColumn => col(key, label, { type: 'number' });

const f = (key: string, label: string, type: FieldDef['type'] = 'text', extra?: Partial<FieldDef>): FieldDef => ({
  key, label, type, ...extra,
});
const sel = (key: string, label: string, options: string[], required = true): FieldDef =>
  f(key, label, 'select', {
    required,
    options: options.map((o) => ({ value: o, label: o[0].toUpperCase() + o.slice(1).replace(/-/g, ' ') })),
  });

/* ============================ 1. LUXURY PLANNERS ============================ */

const plannerStages: StageDef[] = [
  { id: 'draft', label: 'Draft', color: 'var(--wf-ink-faint)' },
  { id: 'design', label: 'Design', color: 'var(--wf-champagne)' },
  { id: 'planning', label: 'Planning', color: 'var(--wf-info)' },
  { id: 'confirmed', label: 'Confirmed', color: 'var(--wf-sage)' },
  { id: 'executed', label: 'Executed', color: 'var(--wf-success)' },
];

const planner: WorkspaceDef = {
  category: 'luxury-planner',
  routePrefix: 'planner',
  label: 'Luxury Planner',
  icon: LucideGem.icon,
  accent: '#7d8f69',
  dashboard: {
    subtitle: 'Event portfolio, budgets and guest experience at a glance',
    kpis: [
      { label: 'Active events', value: '3', icon: LucideCalendarCheck.icon, delta: 12, deltaLabel: 'vs last month' },
      { label: 'Budget utilised', value: '78%', icon: LucideWallet.icon, delta: 5, deltaLabel: 'avg across events' },
      { label: 'RSVP rate', value: '84%', icon: LucideUsers.icon, delta: 9, deltaLabel: 'Nora & Fahad wedding' },
      { label: 'Vendors confirmed', value: '18/22', icon: LucidePackageCheck.icon, delta: 3, deltaLabel: 'this quarter' },
    ],
    chart: {
      type: 'line',
      title: 'Event spend trend',
      labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      data: [42, 55, 48, 71, 64, 92],
      dataLabel: 'Spend (AED k)',
    },
    secondaryChart: {
      type: 'doughnut',
      title: 'Budget by category',
      labels: ['Venue', 'Catering', 'Décor', 'AV', 'Talent'],
      data: [38, 24, 16, 12, 10],
      dataLabel: 'Share %',
      colors: ['#7d8f69', '#c9a86a', '#8fa3b8', '#b08968', '#9c8b7a'],
    },
    previews: [
      { title: 'Event pipeline', entity: 'planner-events', linkTo: '/planner/events', limit: 4, columns: [col('name', 'Event'), col('client', 'Client'), date('date', 'Date'), num('guests', 'Guests'), badgeCol('stage', 'Stage')] },
      { title: 'Pending RSVPs', entity: 'planner-rsvps', linkTo: '/planner/rsvp', limit: 4, columns: [col('guest', 'Guest'), col('event', 'Event'), col('side', 'Party'), badgeCol('status', 'Status')] },
    ],
    aiText: 'WedFlow AI: The Nora & Fahad wedding is 92% budget-utilised with 8 days to go — catering ran 7% over estimate. Consider confirming final headcount to avoid last-minute vendor surcharges.',
    widget: 'budget',
  },
  modules: [
    {
      id: 'planner-events', label: 'Event Planning', icon: LucideCalendarCheck.icon, path: 'events',
      entity: 'planner-events', kind: 'board', stages: plannerStages,
      boardCard: { title: 'name', subtitle: 'client', meta: 'date' },
      columns: [col('name', 'Event'), col('client', 'Client'), date('date', 'Date'), num('guests', 'Guests'), money('budget', 'Budget'), badgeCol('stage', 'Stage')],
      fields: [
        f('name', 'Event name', 'text', { required: true }),
        f('client', 'Client', 'text', { required: true }),
        sel('stage', 'Stage', plannerStages.map((s) => s.id)),
        f('date', 'Event date', 'date', { required: true }),
        f('guests', 'Guests', 'number'),
        f('budget', 'Budget (AED)', 'number'),
        f('planner', 'Lead planner', 'text'),
      ],
      filters: [{ key: 'stage', label: 'Stage', options: plannerStages.map((s) => ({ value: s.id, label: s.label })) }],
    },
    {
      id: 'planner-guests', label: 'Guest Management', icon: LucideUsers.icon, path: 'guests',
      entity: 'planner-guests', kind: 'table',
      columns: [col('name', 'Guest'), col('event', 'Event'), col('table', 'Table'), col('meal', 'Meal'), col('vip', 'VIP'), badgeCol('status', 'Status')],
      fields: [
        f('name', 'Guest name', 'text', { required: true }),
        f('event', 'Event', 'text', { required: true }),
        f('table', 'Table', 'text'),
        sel('meal', 'Meal', ['Standard', 'Premium', 'Vegetarian', 'Gourmet', 'Kids']),
        sel('status', 'Status', ['confirmed', 'pending', 'declined']),
        f('vip', 'VIP guest', 'checkbox'),
      ],
      filters: [{ key: 'event', label: 'Event', options: [{ value: 'Nora & Fahad Palace Wedding', label: 'Nora & Fahad' }, { value: 'Cedar & Co. Annual Gala', label: 'Cedar Gala' }] }],
    },
    {
      id: 'planner-rsvp', label: 'RSVP Management', icon: LucideListChecks.icon, path: 'rsvp',
      entity: 'planner-rsvps', kind: 'table',
      columns: [col('guest', 'Guest'), col('event', 'Event'), col('side', 'Party'), badgeCol('status', 'Status'), date('respondedAt', 'Responded')],
      fields: [
        f('guest', 'Guest name', 'text', { required: true }),
        f('event', 'Event', 'text', { required: true }),
        f('side', 'Party / group', 'text'),
        sel('status', 'RSVP', ['pending', 'accepted', 'declined']),
      ],
      filters: [{ key: 'status', label: 'Status', options: [{ value: 'pending', label: 'Pending' }, { value: 'accepted', label: 'Accepted' }, { value: 'declined', label: 'Declined' }] }],
    },
    {
      id: 'planner-budget', label: 'Budget Planner', icon: LucideWallet.icon, path: 'budget',
      entity: 'planner-budget', kind: 'table',
      columns: [col('event', 'Event'), col('category', 'Category'), col('item', 'Item'), money('estimated', 'Estimated'), money('actual', 'Actual'), col('variance', 'Variance')],
      fields: [
        f('event', 'Event', 'text', { required: true }),
        sel('category', 'Category', ['Venue', 'Catering', 'Décor', 'AV', 'Talent', 'Photography', 'Other']),
        f('item', 'Line item', 'text', { required: true }),
        f('estimated', 'Estimated (AED)', 'number', { required: true }),
        f('actual', 'Actual (AED)', 'number'),
      ],
      filters: [{ key: 'event', label: 'Event', options: [{ value: 'Nora & Fahad Palace Wedding', label: 'Nora & Fahad' }, { value: 'Cedar & Co. Annual Gala', label: 'Cedar Gala' }] }],
    },
  ],
};

/* ============================ 2. VIDEOGRAPHY ============================ */

const videoStages: StageDef[] = [
  { id: 'pitch', label: 'Pitch', color: 'var(--wf-ink-faint)' },
  { id: 'pre-prod', label: 'Pre-production', color: 'var(--wf-info)' },
  { id: 'shooting', label: 'Shooting', color: 'var(--wf-warning)' },
  { id: 'editing', label: 'Editing', color: 'var(--wf-champagne)' },
  { id: 'review', label: 'Client review', color: 'var(--wf-sage)' },
  { id: 'delivered', label: 'Delivered', color: 'var(--wf-success)' },
];

const videography: WorkspaceDef = {
  category: 'videography',
  routePrefix: 'video',
  label: 'Videography',
  icon: LucideClapperboard.icon,
  accent: '#8fa3b8',
  dashboard: {
    subtitle: 'Shoots, edits and deliveries across your video pipeline',
    kpis: [
      { label: 'Active projects', value: '4', icon: LucideFilm.icon, delta: 8, deltaLabel: 'vs last month' },
      { label: 'Shoot days booked', value: '11', icon: LucideCalendarCheck.icon, delta: 2, deltaLabel: 'next 30 days' },
      { label: 'Footage logged', value: '42h', icon: LucideCamera.icon, delta: 15, deltaLabel: 'this month' },
      { label: 'Deliveries due', value: '3', icon: LucideSend.icon, delta: -1, deltaLabel: 'next 14 days' },
    ],
    chart: {
      type: 'bar',
      title: 'Edit hours per project',
      labels: ['NYE Film', 'Nora Wedding', 'Ramadan', 'Lumina', 'Cedar'],
      data: [18, 32, 24, 40, 12],
      dataLabel: 'Hours',
    },
    secondaryChart: {
      type: 'doughnut',
      title: 'Projects by stage',
      labels: ['Shooting', 'Editing', 'Review', 'Delivered'],
      data: [1, 1, 1, 1],
      dataLabel: 'Projects',
      colors: ['#8fa3b8', '#c9a86a', '#7d8f69', '#9c8b7a'],
    },
    previews: [
      { title: 'Production pipeline', entity: 'video-projects', linkTo: '/video/projects', limit: 4, columns: [col('name', 'Project'), col('client', 'Client'), date('shootDate', 'Shoot'), money('budget', 'Budget'), badgeCol('stage', 'Stage')] },
      { title: 'Upcoming shoots', entity: 'video-shoots', linkTo: '/video/shoots', limit: 4, columns: [col('project', 'Project'), date('date', 'Date'), col('location', 'Location'), num('crew', 'Crew'), badgeCol('status', 'Status')] },
    ],
    aiText: 'WedFlow AI: The Lumina launch film has the largest edit workload (40h estimated). Nora & Fahad wedding film is in client review — delivery is due Jan 11, only 22 days out. Prioritise the first cut this week.',
    widget: 'pipeline',
  },
  modules: [
    {
      id: 'video-projects', label: 'Video Projects', icon: LucideFilm.icon, path: 'projects',
      entity: 'video-projects', kind: 'board', stages: videoStages,
      boardCard: { title: 'name', subtitle: 'client', meta: 'shootDate' },
      columns: [col('name', 'Project'), col('client', 'Client'), col('lead', 'Lead'), date('shootDate', 'Shoot date'), money('budget', 'Budget'), badgeCol('stage', 'Stage')],
      fields: [
        f('name', 'Project name', 'text', { required: true }),
        f('client', 'Client', 'text', { required: true }),
        sel('stage', 'Stage', videoStages.map((s) => s.id)),
        f('shootDate', 'Shoot date', 'date'),
        f('budget', 'Budget (AED)', 'number'),
        f('lead', 'Lead shooter', 'text'),
      ],
      filters: [{ key: 'stage', label: 'Stage', options: videoStages.map((s) => ({ value: s.id, label: s.label })) }],
    },
    {
      id: 'video-shoots', label: 'Shoot Planning', icon: LucideCalendarCheck.icon, path: 'shoots',
      entity: 'video-shoots', kind: 'table',
      columns: [col('project', 'Project'), date('date', 'Date'), col('location', 'Location'), num('crew', 'Crew'), badgeCol('status', 'Status')],
      fields: [
        f('project', 'Project', 'text', { required: true }),
        f('date', 'Date', 'date', { required: true }),
        f('location', 'Location', 'text', { required: true }),
        f('crew', 'Crew size', 'number'),
        sel('status', 'Status', ['tentative', 'confirmed', 'scheduled', 'completed', 'cancelled']),
      ],
      filters: [{ key: 'status', label: 'Status', options: [{ value: 'confirmed', label: 'Confirmed' }, { value: 'scheduled', label: 'Scheduled' }, { value: 'completed', label: 'Completed' }] }],
    },
    {
      id: 'video-delivery', label: 'Delivery', icon: LucideSend.icon, path: 'delivery',
      entity: 'video-deliveries', kind: 'table',
      columns: [col('project', 'Project'), col('client', 'Client'), date('dueDate', 'Due'), col('format', 'Format'), badgeCol('status', 'Status')],
      fields: [
        f('project', 'Project', 'text', { required: true }),
        f('client', 'Client', 'text', { required: true }),
        f('dueDate', 'Due date', 'date', { required: true }),
        sel('format', 'Format', ['4K + 1080p', '4K + highlight', '1080p', 'Web only']),
        sel('status', 'Status', ['pending', 'in-progress', 'delivered']),
      ],
      filters: [{ key: 'status', label: 'Status', options: [{ value: 'pending', label: 'Pending' }, { value: 'in-progress', label: 'In progress' }, { value: 'delivered', label: 'Delivered' }] }],
    },
  ],
};

/* ============================ 3. EVENT PRODUCTION ============================ */

const prodStages: StageDef[] = [
  { id: 'intake', label: 'Intake', color: 'var(--wf-ink-faint)' },
  { id: 'prep', label: 'Prep', color: 'var(--wf-info)' },
  { id: 'build', label: 'Build / Load', color: 'var(--wf-warning)' },
  { id: 'show', label: 'Show live', color: 'var(--wf-champagne)' },
  { id: 'strike', label: 'Strike', color: 'var(--wf-sage)' },
  { id: 'complete', label: 'Complete', color: 'var(--wf-success)' },
];

const production: WorkspaceDef = {
  category: 'production',
  routePrefix: 'production',
  label: 'Event Production',
  icon: LucideLamp.icon,
  accent: '#b08968',
  dashboard: {
    subtitle: 'Inventory, logistics and show execution control',
    kpis: [
      { label: 'Active productions', value: '3', icon: LucideFolderKanban.icon, delta: 1, deltaLabel: 'vs last month' },
      { label: 'Equipment deployed', value: '68%', icon: LucidePackage.icon, delta: 7, deltaLabel: 'of total stock' },
      { label: 'Open logistics', value: '3', icon: LucideTruck.icon, delta: -2, deltaLabel: 'this week' },
      { label: 'Maintenance due', value: '2', icon: LucideWrench.icon, delta: 1, deltaLabel: 'items flagged' },
    ],
    chart: {
      type: 'bar',
      title: 'Equipment utilisation by category',
      labels: ['Lighting', 'Audio', 'Video', 'Staging', 'Effects'],
      data: [82, 74, 61, 45, 30],
      dataLabel: 'Utilisation %',
    },
    secondaryChart: {
      type: 'doughnut',
      title: 'Warehouse zones',
      labels: ['Rigging', 'Audio', 'Video', 'Staging', 'Effects'],
      data: [22, 20, 18, 24, 16],
      dataLabel: 'Items',
      colors: ['#b08968', '#7d8f69', '#8fa3b8', '#c9a86a', '#9c8b7a'],
    },
    previews: [
      { title: 'Production pipeline', entity: 'prod-projects', linkTo: '/production/projects', limit: 4, columns: [col('name', 'Project'), col('client', 'Client'), date('date', 'Date'), money('value', 'Value'), badgeCol('stage', 'Stage')] },
      { title: 'Inventory alerts', entity: 'prod-inventory', linkTo: '/production/inventory', limit: 4, columns: [col('item', 'Item'), col('sku', 'SKU'), col('zone', 'Zone'), num('qty', 'Qty'), badgeCol('status', 'Status')] },
    ],
    aiText: 'WedFlow AI: 6 LED video wall panels are flagged for maintenance and the Lumina launch needs the full wall on Jan 15. Schedule the repair this week or arrange a backup panel from staging stock.',
    widget: 'availability',
  },
  modules: [
    {
      id: 'prod-projects', label: 'Production Projects', icon: LucideFolderKanban.icon, path: 'projects',
      entity: 'prod-projects', kind: 'board', stages: prodStages,
      boardCard: { title: 'name', subtitle: 'client', meta: 'date' },
      columns: [col('name', 'Project'), col('client', 'Client'), col('lead', 'Lead'), date('date', 'Date'), money('value', 'Value'), badgeCol('stage', 'Stage')],
      fields: [
        f('name', 'Project name', 'text', { required: true }),
        f('client', 'Client', 'text', { required: true }),
        sel('stage', 'Stage', prodStages.map((s) => s.id)),
        f('date', 'Event date', 'date', { required: true }),
        f('value', 'Contract value (AED)', 'number'),
        f('lead', 'Production lead', 'text'),
      ],
      filters: [{ key: 'stage', label: 'Stage', options: prodStages.map((s) => ({ value: s.id, label: s.label })) }],
    },
    {
      id: 'prod-inventory', label: 'Equipment Inventory', icon: LucidePackage.icon, path: 'inventory',
      entity: 'prod-inventory', kind: 'table',
      columns: [col('item', 'Item'), col('sku', 'SKU'), col('zone', 'Warehouse zone'), num('qty', 'Qty'), badgeCol('status', 'Status')],
      fields: [
        f('item', 'Item name', 'text', { required: true }),
        f('sku', 'SKU', 'text', { required: true }),
        sel('zone', 'Zone', ['A1 · Rigging', 'A3 · Rigging', 'B2 · Audio', 'B4 · Effects', 'C1 · Video', 'D1 · Staging']),
        f('qty', 'Quantity', 'number', { required: true }),
        sel('status', 'Status', ['available', 'deployed', 'maintenance', 'damaged']),
      ],
      filters: [{ key: 'status', label: 'Status', options: [{ value: 'available', label: 'Available' }, { value: 'deployed', label: 'Deployed' }, { value: 'maintenance', label: 'Maintenance' }] }],
    },
    {
      id: 'prod-logistics', label: 'Logistics', icon: LucideTruck.icon, path: 'logistics',
      entity: 'prod-logistics', kind: 'table',
      columns: [col('order', 'Order'), col('route', 'Route'), col('vehicle', 'Vehicle'), date('date', 'Date'), badgeCol('status', 'Status')],
      fields: [
        f('order', 'Order name', 'text', { required: true }),
        f('route', 'Route', 'text', { required: true }),
        sel('vehicle', 'Vehicle', ['Truck 01', 'Truck 02', 'Truck 03', 'Van 01', 'Van 02']),
        f('date', 'Date', 'date', { required: true }),
        sel('status', 'Status', ['draft', 'scheduled', 'confirmed', 'completed', 'cancelled']),
      ],
      filters: [{ key: 'status', label: 'Status', options: [{ value: 'scheduled', label: 'Scheduled' }, { value: 'confirmed', label: 'Confirmed' }, { value: 'completed', label: 'Completed' }] }],
    },
  ],
};

/* ============================ 4. WEDDING STUDIO ============================ */

const studioStages: StageDef[] = [
  { id: 'scheduled', label: 'Scheduled', color: 'var(--wf-ink-faint)' },
  { id: 'shooting', label: 'Shooting', color: 'var(--wf-warning)' },
  { id: 'upload', label: 'Upload', color: 'var(--wf-info)' },
  { id: 'selection', label: 'Client selection', color: 'var(--wf-champagne)' },
  { id: 'editing', label: 'Editing', color: 'var(--wf-sage)' },
  { id: 'qc', label: 'Quality check', color: 'var(--wf-warning)' },
  { id: 'delivered', label: 'Delivered', color: 'var(--wf-success)' },
];

const studio: WorkspaceDef = {
  category: 'wedding-studio',
  routePrefix: 'studio',
  label: 'Wedding Studio',
  icon: LucideCamera.icon,
  accent: '#9c8b7a',
  dashboard: {
    subtitle: 'Shoots, culling, albums and client galleries',
    kpis: [
      { label: 'Shoots this month', value: '6', icon: LucideCamera.icon, delta: 20, deltaLabel: 'vs last month' },
      { label: 'Photos in selection', value: '852', icon: LucideImages.icon, delta: 11, deltaLabel: 'awaiting client picks' },
      { label: 'Albums in QC', value: '2', icon: LucidePackageCheck.icon, delta: -1, deltaLabel: 'vs last week' },
      { label: 'Live galleries', value: '4', icon: LucideLandmark.icon, delta: 1, deltaLabel: 'clients viewing' },
    ],
    chart: {
      type: 'bar',
      title: 'Photos delivered per month',
      labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      data: [1240, 980, 1560, 1100, 1890, 1420],
      dataLabel: 'Photos',
    },
    secondaryChart: {
      type: 'doughnut',
      title: 'Pipeline stages',
      labels: ['Scheduled', 'Shooting', 'Selection', 'Editing', 'QC', 'Delivered'],
      data: [1, 1, 1, 1, 0, 1],
      dataLabel: 'Shoots',
      colors: ['#9c8b7a', '#c9a86a', '#7d8f69', '#8fa3b8', '#b08968', '#6f7d5c'],
    },
    previews: [
      { title: 'Shoot pipeline', entity: 'studio-shoots', linkTo: '/studio/shoots', limit: 4, columns: [col('client', 'Client'), col('type', 'Type'), col('photographer', 'Photographer'), date('date', 'Date'), num('photos', 'Photos'), badgeCol('stage', 'Stage')] },
      { title: 'Client galleries', entity: 'studio-galleries', linkTo: '/studio/gallery', limit: 4, columns: [col('client', 'Client'), col('shoot', 'Shoot'), num('photos', 'Photos'), badgeCol('status', 'Status')] },
    ],
    aiText: 'WedFlow AI: Nora Al-Farsi\'s engagement gallery has 512 photos and selection opened Dec 19 — clients who select within 5 days deliver albums 30% faster. Send a gentle nudge before the weekend.',
    widget: 'pipeline',
  },
  modules: [
    {
      id: 'studio-shoots', label: 'Shoot Management', icon: LucideCamera.icon, path: 'shoots',
      entity: 'studio-shoots', kind: 'board', stages: studioStages,
      boardCard: { title: 'client', subtitle: 'type', meta: 'date' },
      columns: [col('client', 'Client'), col('type', 'Type'), col('photographer', 'Photographer'), date('date', 'Date'), num('photos', 'Photos'), badgeCol('stage', 'Stage')],
      fields: [
        f('client', 'Client name', 'text', { required: true }),
        sel('type', 'Shoot type', ['Wedding', 'Engagement', 'Pre-wedding', 'Anniversary', 'Corporate headshots', 'Property', 'Other']),
        f('date', 'Shoot date', 'date', { required: true }),
        f('photographer', 'Photographer', 'text', { required: true }),
        sel('stage', 'Stage', studioStages.map((s) => s.id)),
        f('photos', 'Photos captured', 'number'),
      ],
      filters: [{ key: 'stage', label: 'Stage', options: studioStages.map((s) => ({ value: s.id, label: s.label })) }],
    },
    {
      id: 'studio-packages', label: 'Photography Packages', icon: LucidePackage.icon, path: 'packages',
      entity: 'studio-packages', kind: 'table',
      columns: [col('name', 'Package'), col('coverage', 'Coverage'), col('photos', 'Photos'), col('delivery', 'Delivery'), money('price', 'Price'), badgeCol('active', 'Active')],
      fields: [
        f('name', 'Package name', 'text', { required: true }),
        f('coverage', 'Coverage', 'text', { required: true }),
        f('photos', 'Photo allowance', 'text'),
        f('delivery', 'Delivery', 'text'),
        f('price', 'Price (AED)', 'number', { required: true }),
        f('active', 'Active', 'checkbox'),
      ],
    },
    {
      id: 'studio-gallery', label: 'Client Gallery', icon: LucideImages.icon, path: 'gallery',
      entity: 'studio-galleries', kind: 'table',
      columns: [col('client', 'Client'), col('shoot', 'Shoot'), num('photos', 'Photos'), date('deliveredAt', 'Delivered'), badgeCol('status', 'Status')],
      fields: [
        f('client', 'Client', 'text', { required: true }),
        f('shoot', 'Shoot name', 'text', { required: true }),
        f('photos', 'Photos', 'number'),
        sel('status', 'Status', ['upload', 'processing', 'selection', 'live', 'delivered']),
        f('deliveredAt', 'Delivered date', 'date'),
      ],
      filters: [{ key: 'status', label: 'Status', options: [{ value: 'selection', label: 'In selection' }, { value: 'live', label: 'Live' }, { value: 'delivered', label: 'Delivered' }] }],
    },
  ],
};

/* ============================ 5. RENTAL ============================ */

const rentalStages: StageDef[] = [
  { id: 'requested', label: 'Requested', color: 'var(--wf-ink-faint)' },
  { id: 'approved', label: 'Approved', color: 'var(--wf-sage)' },
  { id: 'dispatched', label: 'Dispatched', color: 'var(--wf-warning)' },
  { id: 'on-rent', label: 'On rent', color: 'var(--wf-champagne)' },
  { id: 'returned', label: 'Returned', color: 'var(--wf-success)' },
];

const rental: WorkspaceDef = {
  category: 'rental',
  routePrefix: 'rental',
  label: 'Rental Business',
  icon: LucidePackage.icon,
  accent: '#6f7d5c',
  dashboard: {
    subtitle: 'Catalogue, reservations, dispatch and returns',
    kpis: [
      { label: 'Active reservations', value: '7', icon: LucideCalendarCheck.icon, delta: 3, deltaLabel: 'this month' },
      { label: 'Products out', value: '34%', icon: LucidePackage.icon, delta: -4, deltaLabel: 'of catalogue' },
      { label: 'Returns due', value: '2', icon: LucideTruck.icon, delta: 1, deltaLabel: 'this week' },
      { label: 'Damage claims', value: '1', icon: LucideWrench.icon, delta: 0, deltaLabel: 'open cases' },
    ],
    chart: {
      type: 'bar',
      title: 'Reservation value by month',
      labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      data: [18, 24, 31, 27, 38, 44],
      dataLabel: 'AED k',
    },
    secondaryChart: {
      type: 'doughnut',
      title: 'Stock by category',
      labels: ['Furniture', 'Décor', 'AV', 'Lighting', 'Tableware'],
      data: [35, 25, 18, 12, 10],
      dataLabel: 'SKUs',
      colors: ['#6f7d5c', '#c9a86a', '#8fa3b8', '#b08968', '#9c8b7a'],
    },
    previews: [
      { title: 'Reservation pipeline', entity: 'rental-reservations', linkTo: '/rental/reservations', limit: 4, columns: [col('client', 'Client'), col('items', 'Items'), col('dates', 'Dates'), money('value', 'Value'), badgeCol('stage', 'Stage')] },
      { title: 'Dispatch queue', entity: 'rental-dispatch', linkTo: '/rental/dispatch', limit: 4, columns: [col('reservation', 'Reservation'), col('vehicle', 'Vehicle'), date('dispatchedAt', 'Date'), badgeCol('status', 'Status')] },
    ],
    aiText: 'WedFlow AI: 3 reservations overlap Jan 18–23 (Yusuf Ali, Fatima Zayed, Nora wedding returns). Check stock conflicts on chivari chairs — current availability may not cover all three events.',
    widget: 'availability',
  },
  modules: [
    {
      id: 'rental-catalogue', label: 'Product Catalogue', icon: LucidePackage.icon, path: 'catalogue',
      entity: 'rental-products', kind: 'table',
      columns: [col('name', 'Product'), col('sku', 'SKU'), col('category', 'Category'), money('dailyRate', 'Daily rate'), num('stock', 'Stock'), badgeCol('status', 'Status')],
      fields: [
        f('name', 'Product name', 'text', { required: true }),
        f('sku', 'SKU', 'text', { required: true }),
        sel('category', 'Category', ['Furniture', 'Décor', 'AV', 'Lighting', 'Tableware', 'Tentage', 'Linen']),
        f('dailyRate', 'Daily rate (AED)', 'number', { required: true }),
        f('stock', 'Stock qty', 'number', { required: true }),
        sel('status', 'Status', ['available', 'deployed', 'maintenance', 'damaged']),
      ],
      filters: [{ key: 'status', label: 'Status', options: [{ value: 'available', label: 'Available' }, { value: 'deployed', label: 'Deployed' }, { value: 'maintenance', label: 'Maintenance' }] }],
    },
    {
      id: 'rental-reservations', label: 'Rental Reservations', icon: LucideCalendarCheck.icon, path: 'reservations',
      entity: 'rental-reservations', kind: 'board', stages: rentalStages,
      boardCard: { title: 'client', subtitle: 'items', meta: 'dates' },
      columns: [col('client', 'Client'), col('items', 'Items'), col('dates', 'Dates'), money('value', 'Value'), badgeCol('stage', 'Stage')],
      fields: [
        f('client', 'Client', 'text', { required: true }),
        f('items', 'Items summary', 'text', { required: true }),
        f('dates', 'Date range', 'text', { required: true }),
        f('value', 'Value (AED)', 'number'),
        sel('stage', 'Stage', rentalStages.map((s) => s.id)),
      ],
      filters: [{ key: 'stage', label: 'Stage', options: rentalStages.map((s) => ({ value: s.id, label: s.label })) }],
    },
    {
      id: 'rental-dispatch', label: 'Dispatch & Returns', icon: LucideTruck.icon, path: 'dispatch',
      entity: 'rental-dispatch', kind: 'table',
      columns: [col('reservation', 'Reservation'), col('items', 'Items'), col('vehicle', 'Vehicle'), date('dispatchedAt', 'Date'), badgeCol('status', 'Status')],
      fields: [
        f('reservation', 'Reservation', 'text', { required: true }),
        f('items', 'Items', 'text', { required: true }),
        sel('vehicle', 'Vehicle', ['Van 01', 'Van 02', 'Truck 04', 'Truck 05']),
        f('dispatchedAt', 'Dispatch date', 'date'),
        sel('status', 'Status', ['pending', 'scheduled', 'out', 'returned', 'issue']),
      ],
      filters: [{ key: 'status', label: 'Status', options: [{ value: 'out', label: 'Out' }, { value: 'scheduled', label: 'Scheduled' }, { value: 'returned', label: 'Returned' }] }],
    },
  ],
};

/* ============================ 6. VENUE ============================ */

const venueStages: StageDef[] = [
  { id: 'inquiry', label: 'Inquiry', color: 'var(--wf-ink-faint)' },
  { id: 'site-visit', label: 'Site visit', color: 'var(--wf-warning)' },
  { id: 'proposal', label: 'Proposal', color: 'var(--wf-champagne)' },
  { id: 'confirmed', label: 'Confirmed', color: 'var(--wf-sage)' },
  { id: 'completed', label: 'Completed', color: 'var(--wf-success)' },
];

const venue: WorkspaceDef = {
  category: 'venue',
  routePrefix: 'venue',
  label: 'Venue',
  icon: LucideLandmark.icon,
  accent: '#8fa3b8',
  dashboard: {
    subtitle: 'Spaces, reservations, site visits and occupancy',
    kpis: [
      { label: 'Reservations (30d)', value: '9', icon: LucideCalendarCheck.icon, delta: 22, deltaLabel: 'vs last month' },
      { label: 'Occupancy rate', value: '64%', icon: LucideLandmark.icon, delta: 6, deltaLabel: 'December' },
      { label: 'Site visits booked', value: '4', icon: LucideUsers.icon, delta: 1, deltaLabel: 'this week' },
      { label: 'Revenue pipeline', value: 'AED 285k', icon: LucideBanknote.icon, delta: 14, deltaLabel: 'open proposals' },
    ],
    chart: {
      type: 'bar',
      title: 'Bookings per month',
      labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      data: [12, 15, 11, 18, 22, 26],
      dataLabel: 'Bookings',
    },
    secondaryChart: {
      type: 'doughnut',
      title: 'Space utilisation',
      labels: ['Grand Ballroom', 'Garden Pavilion', 'Rooftop', 'Conference', 'Pool Deck'],
      data: [88, 72, 55, 41, 68],
      dataLabel: 'Utilisation %',
      colors: ['#8fa3b8', '#7d8f69', '#c9a86a', '#b08968', '#6f7d5c'],
    },
    previews: [
      { title: 'Reservation pipeline', entity: 'venue-reservations', linkTo: '/venue/reservations', limit: 4, columns: [col('client', 'Client'), col('space', 'Space'), col('event', 'Event'), date('date', 'Date'), num('guests', 'Guests'), badgeCol('stage', 'Stage')] },
      { title: 'Upcoming site visits', entity: 'venue-visits', linkTo: '/venue/visits', limit: 4, columns: [col('client', 'Client'), col('space', 'Space'), date('date', 'Date'), badgeCol('outcome', 'Outcome')] },
    ],
    aiText: 'WedFlow AI: Grand Ballroom occupancy hits 88% in December — only 2 slots remain for NYE week. Proactively offer the Garden Pavilion to the Cedar & Co. gala inquiry before a competitor does.',
    widget: 'occupancy',
  },
  modules: [
    {
      id: 'venue-catalogue', label: 'Venue Catalogue', icon: LucideLandmark.icon, path: 'catalogue',
      entity: 'venue-spaces', kind: 'table',
      columns: [col('name', 'Space'), col('type', 'Type'), num('capacity', 'Capacity'), money('rate', 'Rate / event'), badgeCol('status', 'Status')],
      fields: [
        f('name', 'Space name', 'text', { required: true }),
        sel('type', 'Type', ['Indoor', 'Outdoor', 'Hybrid']),
        f('capacity', 'Guest capacity', 'number', { required: true }),
        f('rate', 'Rate per event (AED)', 'number', { required: true }),
        sel('status', 'Status', ['available', 'maintenance', 'reserved', 'closed']),
      ],
      filters: [{ key: 'type', label: 'Type', options: [{ value: 'Indoor', label: 'Indoor' }, { value: 'Outdoor', label: 'Outdoor' }, { value: 'Hybrid', label: 'Hybrid' }] }],
    },
    {
      id: 'venue-reservations', label: 'Reservations', icon: LucideCalendarCheck.icon, path: 'reservations',
      entity: 'venue-reservations', kind: 'board', stages: venueStages,
      boardCard: { title: 'client', subtitle: 'event', meta: 'date' },
      columns: [col('client', 'Client'), col('space', 'Space'), col('event', 'Event'), date('date', 'Date'), num('guests', 'Guests'), money('value', 'Value'), badgeCol('stage', 'Stage')],
      fields: [
        f('client', 'Client', 'text', { required: true }),
        f('space', 'Space', 'text', { required: true }),
        f('event', 'Event name', 'text', { required: true }),
        f('date', 'Date', 'date', { required: true }),
        f('guests', 'Guests', 'number'),
        f('value', 'Value (AED)', 'number'),
        sel('stage', 'Stage', venueStages.map((s) => s.id)),
      ],
      filters: [{ key: 'stage', label: 'Stage', options: venueStages.map((s) => ({ value: s.id, label: s.label })) }],
    },
    {
      id: 'venue-visits', label: 'Site Visits', icon: LucideUsers.icon, path: 'visits',
      entity: 'venue-visits', kind: 'table',
      columns: [col('client', 'Client'), col('space', 'Space'), date('date', 'Date'), badgeCol('outcome', 'Outcome'), col('notes', 'Notes')],
      fields: [
        f('client', 'Client', 'text', { required: true }),
        f('space', 'Space', 'text', { required: true }),
        f('date', 'Visit date', 'date', { required: true }),
        sel('outcome', 'Outcome', ['scheduled', 'positive', 'pending', 'lost']),
        f('notes', 'Notes', 'textarea'),
      ],
      filters: [{ key: 'outcome', label: 'Outcome', options: [{ value: 'scheduled', label: 'Scheduled' }, { value: 'positive', label: 'Positive' }, { value: 'pending', label: 'Pending' }] }],
    },
  ],
};

/* ============================ Registry ============================ */

export const WORKSPACES: Record<BusinessCategory, WorkspaceDef> = {
  'luxury-planner': planner,
  videography,
  production,
  'wedding-studio': studio,
  rental,
  venue,
};

export const WORKSPACE_LIST: WorkspaceDef[] = [
  planner,
  videography,
  production,
  studio,
  rental,
  venue,
];

export function getWorkspace(category: BusinessCategory): WorkspaceDef {
  return WORKSPACES[category];
}

export function getWorkspaceByPrefix(prefix: string): WorkspaceDef | undefined {
  return WORKSPACE_LIST.find((w) => w.routePrefix === prefix);
}

export function getModule(workspace: WorkspaceDef, path: string): ModuleDef | undefined {
  return workspace.modules.find((m) => m.path === path);
}
