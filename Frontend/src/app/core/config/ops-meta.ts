import type { TableColumn } from '../../shared/components/data-table/data-table';
import type { FieldDef } from './workspace-meta';

export interface OpsEntityDef {
  entity: string;
  title: string;
  subtitle: string;
  columns: TableColumn[];
  fields: FieldDef[];
  filters?: { key: string; label: string; options: { value: string; label: string }[] }[];
  aiNote?: string;
}

const col = (key: string, label: string, extra?: Partial<TableColumn>): TableColumn => ({ key, label, ...extra });
const badgeCol = (key: string, label: string, extra?: Partial<TableColumn>): TableColumn =>
  col(key, label, { type: 'badge', badgeClass: (r) => statusBadge(String(r[key] ?? '')), ...extra });
const money = (key: string, label: string): TableColumn => col(key, label, { type: 'currency' });
const date = (key: string, label: string): TableColumn => col(key, label, { type: 'date' });
const num = (key: string, label: string): TableColumn => col(key, label, { type: 'number' });

function statusBadge(v: string): string {
  if (['completed', 'paid', 'approved', 'active', 'present', 'done', 'delivered'].includes(v)) return 'wf-badge--success';
  if (['pending', 'sent', 'scheduled', 'draft', 'todo', 'in-progress', 'late', 'review'].includes(v)) return 'wf-badge--warning';
  if (['overdue', 'failed', 'rejected', 'absent', 'cancelled', 'over-budget'].includes(v)) return 'wf-badge--danger';
  if (['leave', 'on-leave'].includes(v)) return 'wf-badge--info';
  return 'wf-badge--neutral';
}

const f = (key: string, label: string, type: FieldDef['type'] = 'text', extra?: Partial<FieldDef>): FieldDef => ({ key, label, type, ...extra });
const sel = (key: string, label: string, options: string[], required = true): FieldDef =>
  f(key, label, 'select', { required, options: options.map((o) => ({ value: o, label: o[0].toUpperCase() + o.slice(1).replace(/-/g, ' ') })) });

export const OPS_ENTITIES: Record<string, OpsEntityDef> = {
  payments: {
    entity: 'payments',
    title: 'Payments',
    subtitle: 'Incoming payments across all business lines',
    columns: [col('ref', 'Ref'), date('date', 'Date'), col('client', 'Client'), col('method', 'Method'), money('amount', 'Amount'), badgeCol('status', 'Status'), col('invoiceRef', 'Invoice')],
    fields: [
      f('ref', 'Reference', 'text', { required: true }),
      f('date', 'Date', 'date', { required: true }),
      f('client', 'Client', 'text', { required: true }),
      sel('method', 'Method', ['bank-transfer', 'card', 'cash', 'cheque']),
      f('amount', 'Amount (AED)', 'number', { required: true }),
      sel('status', 'Status', ['pending', 'completed', 'failed', 'refunded']),
      f('invoiceRef', 'Invoice ref', 'text'),
    ],
    filters: [{ key: 'status', label: 'Status', options: [{ value: 'completed', label: 'Completed' }, { value: 'pending', label: 'Pending' }, { value: 'failed', label: 'Failed' }] }],
    aiNote: 'WedFlow AI: 2 payments are pending (AED 20,500 total). PAY-3415 failed on a card charge — follow up with Cedar & Co. to reprocess.',
  },

  invoices: {
    entity: 'invoices',
    title: 'Invoices',
    subtitle: 'Issued invoices and payment status',
    columns: [col('ref', 'Ref'), col('client', 'Client'), col('category', 'Category'), date('issueDate', 'Issued'), date('dueDate', 'Due'), money('amount', 'Amount'), badgeCol('status', 'Status')],
    fields: [
      f('ref', 'Reference', 'text', { required: true }),
      f('client', 'Client', 'text', { required: true }),
      sel('category', 'Category', ['Planning', 'Videography', 'Production', 'Studio', 'Rental', 'Venue']),
      f('issueDate', 'Issue date', 'date', { required: true }),
      f('dueDate', 'Due date', 'date', { required: true }),
      f('amount', 'Amount (AED)', 'number', { required: true }),
      sel('status', 'Status', ['draft', 'sent', 'paid', 'overdue', 'cancelled']),
    ],
    filters: [{ key: 'status', label: 'Status', options: [{ value: 'paid', label: 'Paid' }, { value: 'sent', label: 'Sent' }, { value: 'overdue', label: 'Overdue' }, { value: 'draft', label: 'Draft' }] }],
    aiNote: 'WedFlow AI: INV-3350 from Noor Events is 7 days overdue (AED 22,000). Send a reminder today — overdue invoices older than 14 days have a 40% lower recovery rate.',
  },

  expenses: {
    entity: 'expenses',
    title: 'Expenses',
    subtitle: 'Business expenses and approvals',
    columns: [date('date', 'Date'), col('vendor', 'Vendor'), col('category', 'Category'), money('amount', 'Amount'), badgeCol('status', 'Status'), col('receipt', 'Receipt')],
    fields: [
      f('date', 'Date', 'date', { required: true }),
      f('vendor', 'Vendor / payee', 'text', { required: true }),
      sel('category', 'Category', ['Software', 'Venue hire', 'Transport', 'Equipment', 'Marketing', 'Team', 'Other']),
      f('amount', 'Amount (AED)', 'number', { required: true }),
      sel('status', 'Status', ['pending', 'approved', 'rejected']),
      f('receipt', 'Receipt attached', 'checkbox'),
    ],
    filters: [{ key: 'status', label: 'Status', options: [{ value: 'approved', label: 'Approved' }, { value: 'pending', label: 'Pending' }, { value: 'rejected', label: 'Rejected' }] }],
    aiNote: 'WedFlow AI: AED 3,200 transport expense is awaiting approval. Expenses without receipts may fail audit — flag any missing documentation before month-end.',
  },

  budgets: {
    entity: 'budgets',
    title: 'Budgets',
    subtitle: 'Departmental and project budgets',
    columns: [col('name', 'Budget'), col('category', 'Category'), col('period', 'Period'), money('allocated', 'Allocated'), money('spent', 'Spent'), col('remaining', 'Remaining'), badgeCol('status', 'Status')],
    fields: [
      f('name', 'Budget name', 'text', { required: true }),
      sel('category', 'Category', ['Marketing', 'Equipment', 'Team', 'Events', 'Software', 'Operations']),
      f('period', 'Period', 'text', { required: true }),
      f('allocated', 'Allocated (AED)', 'number', { required: true }),
      f('spent', 'Spent (AED)', 'number'),
      sel('status', 'Status', ['active', 'closed', 'over-budget']),
    ],
    filters: [{ key: 'status', label: 'Status', options: [{ value: 'active', label: 'Active' }, { value: 'over-budget', label: 'Over budget' }, { value: 'closed', label: 'Closed' }] }],
    aiNote: 'WedFlow AI: "NYE gala contingency" is AED 1,000 over budget. Reallocate from Q4 Marketing (AED 11,500 remaining) or freeze discretionary event spend.',
  },

  'vendor-payments': {
    entity: 'vendor-payments',
    title: 'Vendor Payments',
    subtitle: 'Outgoing payments to vendors and suppliers',
    columns: [col('vendor', 'Vendor'), col('invoiceRef', 'Invoice'), date('dueDate', 'Due'), money('amount', 'Amount'), col('method', 'Method'), badgeCol('status', 'Status')],
    fields: [
      f('vendor', 'Vendor', 'text', { required: true }),
      f('invoiceRef', 'Invoice ref', 'text', { required: true }),
      f('dueDate', 'Due date', 'date', { required: true }),
      f('amount', 'Amount (AED)', 'number', { required: true }),
      sel('method', 'Method', ['bank-transfer', 'card', 'cash', 'cheque']),
      sel('status', 'Status', ['pending', 'scheduled', 'paid', 'overdue']),
    ],
    filters: [{ key: 'status', label: 'Status', options: [{ value: 'paid', label: 'Paid' }, { value: 'pending', label: 'Pending' }, { value: 'scheduled', label: 'Scheduled' }, { value: 'overdue', label: 'Overdue' }] }],
    aiNote: 'WedFlow AI: Catering Partners LLC payment (AED 38,500) is overdue — late fees may apply. Schedule payment today to protect vendor relationships.',
  },

  refunds: {
    entity: 'refunds',
    title: 'Refunds',
    subtitle: 'Refund requests and approvals',
    columns: [col('ref', 'Ref'), col('client', 'Client'), col('originalPayment', 'Original payment'), money('amount', 'Amount'), col('reason', 'Reason'), date('requestedAt', 'Requested'), badgeCol('status', 'Status')],
    fields: [
      f('ref', 'Reference', 'text', { required: true }),
      f('client', 'Client', 'text', { required: true }),
      f('originalPayment', 'Original payment', 'text'),
      f('amount', 'Amount (AED)', 'number', { required: true }),
      f('reason', 'Reason', 'textarea'),
      sel('status', 'Status', ['pending', 'approved', 'rejected', 'processed']),
    ],
    filters: [{ key: 'status', label: 'Status', options: [{ value: 'pending', label: 'Pending' }, { value: 'approved', label: 'Approved' }, { value: 'rejected', label: 'Rejected' }] }],
    aiNote: 'WedFlow AI: 3 refunds pending review (AED 33,800 total). Noor Events\' duplicate-payment claim is clearly valid — prioritise it to avoid chargeback risk.',
  },

  /* ============================ TEAM ============================ */

  attendance: {
    entity: 'attendance',
    title: 'Attendance',
    subtitle: "Today's check-ins and team presence",
    columns: [col('staff', 'Staff'), date('date', 'Date'), col('checkIn', 'Check-in'), col('checkOut', 'Check-out'), num('hours', 'Hours'), badgeCol('status', 'Status')],
    fields: [
      f('staff', 'Staff member', 'text', { required: true }),
      f('date', 'Date', 'date', { required: true }),
      f('checkIn', 'Check-in', 'text'),
      f('checkOut', 'Check-out', 'text'),
      f('hours', 'Hours', 'number'),
      sel('status', 'Status', ['present', 'late', 'absent', 'leave', 'remote']),
    ],
    filters: [{ key: 'status', label: 'Status', options: [{ value: 'present', label: 'Present' }, { value: 'late', label: 'Late' }, { value: 'absent', label: 'Absent' }, { value: 'leave', label: 'On leave' }] }],
    aiNote: 'WedFlow AI: Karim Haddad checked in 75 min late today — 3rd late arrival this month. Worth a friendly check-in about schedule flexibility.',
  },

  'leave-requests': {
    entity: 'leave-requests',
    title: 'Leave Management',
    subtitle: 'Leave requests and approvals',
    columns: [col('staff', 'Staff'), col('type', 'Type'), date('from', 'From'), date('to', 'To'), num('days', 'Days'), col('reason', 'Reason'), badgeCol('status', 'Status')],
    fields: [
      f('staff', 'Staff member', 'text', { required: true }),
      sel('type', 'Type', ['Annual', 'Sick', 'Personal', 'Unpaid', 'Maternity', 'Paternity']),
      f('from', 'From', 'date', { required: true }),
      f('to', 'To', 'date', { required: true }),
      f('days', 'Days', 'number'),
      f('reason', 'Reason', 'textarea'),
      sel('status', 'Status', ['pending', 'approved', 'rejected']),
    ],
    filters: [{ key: 'status', label: 'Status', options: [{ value: 'pending', label: 'Pending' }, { value: 'approved', label: 'Approved' }, { value: 'rejected', label: 'Rejected' }] }],
    aiNote: 'WedFlow AI: Rania Khoury\'s 6-day annual leave (Jan 15–22) overlaps Cedar gala prep. Consider staggering with Maya Chen\'s availability.',
  },

  tasks: {
    entity: 'tasks',
    title: 'Task Management',
    subtitle: 'Team tasks across all projects',
    columns: [col('title', 'Task'), col('assignee', 'Assignee'), col('project', 'Project'), date('dueDate', 'Due'), col('priority', 'Priority'), badgeCol('status', 'Status')],
    fields: [
      f('title', 'Task title', 'text', { required: true }),
      f('assignee', 'Assignee', 'text', { required: true }),
      f('project', 'Project', 'text'),
      f('dueDate', 'Due date', 'date'),
      sel('priority', 'Priority', ['low', 'medium', 'high', 'urgent']),
      sel('status', 'Status', ['todo', 'in-progress', 'review', 'done']),
    ],
    filters: [
      { key: 'status', label: 'Status', options: [{ value: 'todo', label: 'To do' }, { value: 'in-progress', label: 'In progress' }, { value: 'review', label: 'Review' }, { value: 'done', label: 'Done' }] },
      { key: 'priority', label: 'Priority', options: [{ value: 'high', label: 'High' }, { value: 'medium', label: 'Medium' }, { value: 'low', label: 'Low' }] },
    ],
    aiNote: 'WedFlow AI: 3 high-priority tasks due within 7 days — two belong to Maya Chen (album QC + colour grade). Consider redistributing one to balance workload.',
  },

  /* ============================ COMMUNICATION ============================ */

  templates: {
    entity: 'templates',
    title: 'Message Templates',
    subtitle: 'Reusable templates for email, WhatsApp and SMS',
    columns: [col('name', 'Template'), col('channel', 'Channel'), col('subject', 'Subject'), col('preview', 'Preview'), num('usage', 'Used'), col('active', 'Active')],
    fields: [
      f('name', 'Template name', 'text', { required: true }),
      sel('channel', 'Channel', ['email', 'whatsapp', 'sms']),
      f('subject', 'Subject line', 'text'),
      f('preview', 'Message body', 'textarea', { required: true }),
      f('usage', 'Times used', 'number'),
      f('active', 'Active', 'checkbox'),
    ],
    filters: [{ key: 'channel', label: 'Channel', options: [{ value: 'email', label: 'Email' }, { value: 'whatsapp', label: 'WhatsApp' }, { value: 'sms', label: 'SMS' }] }],
    aiNote: 'WedFlow AI: "Quote follow-up" is your most-used template (34 sends). Consider A/B testing a shorter subject line to lift open rates.',
  },

  'automation-rules': {
    entity: 'automation-rules',
    title: 'Automation Rules',
    subtitle: 'Trigger-based automated messaging',
    columns: [col('name', 'Rule'), col('trigger', 'Trigger'), col('action', 'Action'), col('template', 'Template'), col('channel', 'Channel'), col('active', 'Active')],
    fields: [
      f('name', 'Rule name', 'text', { required: true }),
      f('trigger', 'Trigger event', 'text', { required: true, placeholder: 'e.g. booking-approaching' }),
      sel('action', 'Action', ['send-template', 'create-task', 'notify-team', 'update-status']),
      f('template', 'Template', 'text'),
      sel('channel', 'Channel', ['email', 'whatsapp', 'sms']),
      f('active', 'Active', 'checkbox'),
    ],
    aiNote: 'WedFlow AI: 4 of 5 automation rules are active and firing correctly. The post-event review rule is off — enabling it could recover ~15% more reviews.',
  },
};
