import type { Row } from '../services/workspace-data.service';

/**
 * Mock seed data for Phase 5 modules: Finance, Team, Communication.
 * Merged into WorkspaceDataService's store alongside workspace entities.
 */
export const OPS_SEED: Record<string, Row[]> = {
  /* ============================ FINANCE ============================ */

  payments: [
    { id: 'pay_1', ref: 'PAY-3391', date: '2026-12-19', client: 'Lumina Retail Group', method: 'bank-transfer', amount: 12500, status: 'completed', invoiceRef: 'INV-3391' },
    { id: 'pay_2', ref: 'PAY-3388', date: '2026-12-17', client: 'Nora Al-Farsi', method: 'card', amount: 45000, status: 'completed', invoiceRef: 'INV-3388' },
    { id: 'pay_3', ref: 'PAY-3402', date: '2026-12-20', client: 'Sara & Omar Haddad', method: 'bank-transfer', amount: 7500, status: 'pending', invoiceRef: 'INV-3402' },
    { id: 'pay_4', ref: 'PAY-3375', date: '2026-12-10', client: 'The Artisan Hotel', method: 'bank-transfer', amount: 60000, status: 'completed', invoiceRef: 'INV-3375' },
    { id: 'pay_5', ref: 'PAY-3410', date: '2026-12-21', client: 'Yusuf Ali', method: 'cash', amount: 8000, status: 'pending', invoiceRef: 'INV-3410' },
    { id: 'pay_6', ref: 'PAY-3360', date: '2026-12-01', client: 'Noor Events Agency', method: 'bank-transfer', amount: 22000, status: 'completed', invoiceRef: 'INV-3360' },
    { id: 'pay_7', ref: 'PAY-3415', date: '2026-12-22', client: 'Cedar & Co. Law', method: 'card', amount: 15000, status: 'failed', invoiceRef: 'INV-3415' },
  ],

  invoices: [
    { id: 'inv_1', ref: 'INV-3391', client: 'Lumina Retail Group', issueDate: '2026-12-15', dueDate: '2027-01-14', amount: 12500, status: 'paid', category: 'Videography' },
    { id: 'inv_2', ref: 'INV-3388', client: 'Nora Al-Farsi', issueDate: '2026-12-12', dueDate: '2027-01-11', amount: 45000, status: 'paid', category: 'Planning' },
    { id: 'inv_3', ref: 'INV-3402', client: 'Sara & Omar Haddad', issueDate: '2026-12-18', dueDate: '2027-01-17', amount: 7500, status: 'sent', category: 'Studio' },
    { id: 'inv_4', ref: 'INV-3375', client: 'The Artisan Hotel', issueDate: '2026-12-05', dueDate: '2026-12-20', amount: 60000, status: 'paid', category: 'Venue' },
    { id: 'inv_5', ref: 'INV-3410', client: 'Yusuf Ali', issueDate: '2026-12-20', dueDate: '2027-01-19', amount: 8000, status: 'draft', category: 'Rental' },
    { id: 'inv_6', ref: 'INV-3415', client: 'Cedar & Co. Law', issueDate: '2026-12-21', dueDate: '2027-01-20', amount: 15000, status: 'sent', category: 'Production' },
    { id: 'inv_7', ref: 'INV-3350', client: 'Noor Events Agency', issueDate: '2026-11-28', dueDate: '2026-12-13', amount: 22000, status: 'overdue', category: 'Production' },
  ],

  expenses: [
    { id: 'exp_1', date: '2026-12-18', vendor: 'Adobe Creative Cloud', category: 'Software', amount: 1450, status: 'approved', receipt: true },
    { id: 'exp_2', date: '2026-12-16', vendor: 'City Walk venue deposit', category: 'Venue hire', amount: 15000, status: 'approved', receipt: true },
    { id: 'exp_3', date: '2026-12-14', vendor: 'Desert Adventures Co.', category: 'Transport', amount: 3200, status: 'pending', receipt: true },
    { id: 'exp_4', date: '2026-12-12', vendor: 'Studio equipment rental', category: 'Equipment', amount: 6800, status: 'approved', receipt: false },
    { id: 'exp_5', date: '2026-12-10', vendor: 'Print & Design House', category: 'Marketing', amount: 2400, status: 'rejected', receipt: true },
    { id: 'exp_6', date: '2026-12-08', vendor: 'Team lunch — wrap meeting', category: 'Team', amount: 850, status: 'approved', receipt: false },
    { id: 'exp_7', date: '2026-12-05', vendor: 'Fuel — production trucks', category: 'Transport', amount: 1100, status: 'approved', receipt: true },
  ],

  budgets: [
    { id: 'bud_1', name: 'Q4 Marketing', category: 'Marketing', allocated: 40000, spent: 28500, period: 'Oct–Dec', status: 'active' },
    { id: 'bud_2', name: 'Production equipment', category: 'Equipment', allocated: 120000, spent: 96400, period: 'FY 2026', status: 'active' },
    { id: 'bud_3', name: 'Team training', category: 'Team', allocated: 15000, spent: 6200, period: 'FY 2026', status: 'active' },
    { id: 'bud_4', name: 'NYE gala contingency', category: 'Events', allocated: 20000, spent: 21000, period: 'Dec', status: 'over-budget' },
    { id: 'bud_5', name: 'Software subscriptions', category: 'Software', allocated: 18000, spent: 17400, period: 'FY 2026', status: 'active' },
  ],

  'vendor-payments': [
    { id: 'vp_1', vendor: 'City Walk Events', invoiceRef: 'VE-1023', dueDate: '2026-12-25', amount: 15000, status: 'scheduled', method: 'bank-transfer' },
    { id: 'vp_2', vendor: 'Desert Adventures Co.', invoiceRef: 'DA-887', dueDate: '2026-12-28', amount: 3200, status: 'pending', method: 'bank-transfer' },
    { id: 'vp_3', vendor: 'Print & Design House', invoiceRef: 'PD-441', dueDate: '2026-12-20', amount: 2400, status: 'paid', method: 'card' },
    { id: 'vp_4', vendor: 'Studio Light Rentals', invoiceRef: 'SL-209', dueDate: '2027-01-05', amount: 6800, status: 'pending', method: 'bank-transfer' },
    { id: 'vp_5', vendor: 'Catering Partners LLC', invoiceRef: 'CP-556', dueDate: '2026-12-19', amount: 38500, status: 'overdue', method: 'bank-transfer' },
    { id: 'vp_6', vendor: 'Adobe Systems', invoiceRef: 'AD-2026', dueDate: '2026-12-01', amount: 1450, status: 'paid', method: 'card' },
  ],

  refunds: [
    { id: 'rf_1', ref: 'RF-101', client: 'Fatima Zayed', originalPayment: 'PAY-3340', amount: 4000, reason: 'Event cancelled by client', requestedAt: '2026-12-15', status: 'approved' },
    { id: 'rf_2', ref: 'RF-102', client: 'Yusuf Ali', originalPayment: 'PAY-3355', amount: 2800, reason: 'Partial service not delivered', requestedAt: '2026-12-17', status: 'pending' },
    { id: 'rf_3', ref: 'RF-103', client: 'Noor Events Agency', originalPayment: 'PAY-3360', amount: 22000, reason: 'Duplicate payment', requestedAt: '2026-12-18', status: 'pending' },
    { id: 'rf_4', ref: 'RF-104', client: 'Huda Rahman', originalPayment: 'PAY-3301', amount: 1200, reason: 'Package downgrade', requestedAt: '2026-12-05', status: 'rejected' },
  ],

  /* ============================ TEAM ============================ */

  staff: [
    { id: 'st_1', name: 'Ava Rose', email: 'ava@wedflow.ae', role: 'Admin', department: 'Management', phone: '+971 50 111 2233', status: 'active', joined: '2024-01-15' },
    { id: 'st_2', name: 'Omar Farouk', email: 'omar@wedflow.ae', role: 'Videographer', department: 'Creative', phone: '+971 55 222 3344', status: 'active', joined: '2024-03-02' },
    { id: 'st_3', name: 'Maya Chen', email: 'maya@wedflow.ae', role: 'Photographer', department: 'Creative', phone: '+971 52 333 4455', status: 'active', joined: '2024-06-10' },
    { id: 'st_4', name: 'Lina Nasser', email: 'lina@wedflow.ae', role: 'Production Lead', department: 'Operations', phone: '+971 54 444 5566', status: 'active', joined: '2024-02-20' },
    { id: 'st_5', name: 'Karim Haddad', email: 'karim@wedflow.ae', role: 'Rental Coordinator', department: 'Operations', phone: '+971 56 555 6677', status: 'active', joined: '2025-01-08' },
    { id: 'st_6', name: 'Rania Khoury', email: 'rania@wedflow.ae', role: 'Sales Executive', department: 'Sales', phone: '+971 58 666 7788', status: 'active', joined: '2025-04-14' },
    { id: 'st_7', name: 'Tariq Aziz', email: 'tariq@wedflow.ae', role: 'Accountant', department: 'Finance', phone: '+971 50 777 8899', status: 'on-leave', joined: '2024-09-01' },
    { id: 'st_8', name: 'Sofia Marino', email: 'sofia@wedflow.ae', role: 'Designer', department: 'Creative', phone: '+971 52 888 9900', status: 'active', joined: '2025-08-22' },
  ],

  attendance: [
    { id: 'att_1', staff: 'Ava Rose', date: '2026-12-20', checkIn: '08:55', checkOut: '18:02', status: 'present', hours: 9.1 },
    { id: 'att_2', staff: 'Omar Farouk', date: '2026-12-20', checkIn: '09:10', checkOut: '17:45', status: 'present', hours: 8.6 },
    { id: 'att_3', staff: 'Maya Chen', date: '2026-12-20', checkIn: '09:00', checkOut: '18:15', status: 'present', hours: 9.2 },
    { id: 'att_4', staff: 'Lina Nasser', date: '2026-12-20', checkIn: '08:40', checkOut: '17:30', status: 'present', hours: 8.8 },
    { id: 'att_5', staff: 'Karim Haddad', date: '2026-12-20', checkIn: '10:15', checkOut: '19:00', status: 'late', hours: 8.7 },
    { id: 'att_6', staff: 'Tariq Aziz', date: '2026-12-20', checkIn: '—', checkOut: '—', status: 'absent', hours: 0 },
    { id: 'att_7', staff: 'Rania Khoury', date: '2026-12-20', checkIn: '09:05', checkOut: '17:50', status: 'present', hours: 8.8 },
    { id: 'att_8', staff: 'Sofia Marino', date: '2026-12-20', checkIn: '—', checkOut: '—', status: 'leave', hours: 0 },
  ],

  'leave-requests': [
    { id: 'lv_1', staff: 'Tariq Aziz', type: 'Annual', from: '2026-12-22', to: '2026-12-26', days: 5, status: 'approved', reason: 'Family trip' },
    { id: 'lv_2', staff: 'Sofia Marino', type: 'Sick', from: '2026-12-20', to: '2026-12-21', days: 2, status: 'approved', reason: 'Medical certificate provided' },
    { id: 'lv_3', staff: 'Karim Haddad', type: 'Personal', from: '2027-01-05', to: '2027-01-06', days: 2, status: 'pending', reason: 'Relocation' },
    { id: 'lv_4', staff: 'Rania Khoury', type: 'Annual', from: '2027-01-15', to: '2027-01-22', days: 6, status: 'pending', reason: 'Holiday' },
    { id: 'lv_5', staff: 'Maya Chen', type: 'Unpaid', from: '2026-11-30', to: '2026-12-03', days: 4, status: 'rejected', reason: 'Peak season blackout' },
  ],

  tasks: [
    { id: 'tk_1', title: 'Finalise Nora & Fahad seating chart', assignee: 'Ava Rose', project: 'Palace Wedding', dueDate: '2026-12-24', priority: 'high', status: 'in-progress' },
    { id: 'tk_2', title: 'Colour-grade Ramadan film scenes', assignee: 'Maya Chen', project: 'Al Noor Ramadan', dueDate: '2026-12-28', priority: 'high', status: 'in-progress' },
    { id: 'tk_3', title: 'Confirm AV vendor for Lumina launch', assignee: 'Lina Nasser', project: 'Lumina Launch', dueDate: '2026-12-23', priority: 'high', status: 'todo' },
    { id: 'tk_4', title: 'Update rental catalogue prices', assignee: 'Karim Haddad', project: 'Operations', dueDate: '2026-12-26', priority: 'medium', status: 'todo' },
    { id: 'tk_5', title: 'Review Cedar gala proposal draft', assignee: 'Rania Khoury', project: 'Cedar & Co.', dueDate: '2026-12-21', priority: 'medium', status: 'review' },
    { id: 'tk_6', title: 'Month-end invoice reconciliation', assignee: 'Tariq Aziz', project: 'Finance', dueDate: '2026-12-31', priority: 'medium', status: 'todo' },
    { id: 'tk_7', title: 'QC pre-wedding album proof', assignee: 'Maya Chen', project: 'Sara & Omar', dueDate: '2026-12-22', priority: 'low', status: 'done' },
    { id: 'tk_8', title: 'Warehouse stock count — audio', assignee: 'Lina Nasser', project: 'Production', dueDate: '2026-12-27', priority: 'medium', status: 'done' },
  ],

  /* ============================ COMMUNICATION ============================ */

  templates: [
    { id: 'tpl_1', name: 'Quote follow-up', channel: 'email', subject: 'Following up on your quotation', preview: 'Hi {client}, just checking in on QT-{ref}…', usage: 34, active: true },
    { id: 'tpl_2', name: 'Booking confirmation', channel: 'sms', subject: '—', preview: 'WedFlow: Your booking {ref} on {date} is confirmed.', usage: 58, active: true },
    { id: 'tpl_3', name: 'Event reminder (24h)', channel: 'whatsapp', subject: '—', preview: 'Reminder: {event} tomorrow at {time}. See you there!', usage: 21, active: true },
    { id: 'tpl_4', name: 'Payment receipt', channel: 'email', subject: 'Payment received — AED {amount}', preview: 'Thank you {client}, we received your payment…', usage: 47, active: true },
    { id: 'tpl_5', name: 'Gallery delivery', channel: 'email', subject: 'Your photos are ready!', preview: 'Hi {client}, your gallery is live — {count} photos…', usage: 12, active: true },
    { id: 'tpl_6', name: 'Review request', channel: 'sms', subject: '—', preview: 'How was your event? Share your experience: {link}', usage: 19, active: false },
  ],

  'automation-rules': [
    { id: 'ar_1', name: 'Welcome new lead', trigger: 'lead-created', action: 'send-template', template: 'Quote follow-up', channel: 'email', active: true },
    { id: 'ar_2', name: 'Booking reminder 24h', trigger: 'booking-approaching', action: 'send-template', template: 'Event reminder (24h)', channel: 'whatsapp', active: true },
    { id: 'ar_3', name: 'Payment overdue nudge', trigger: 'invoice-overdue-3d', action: 'send-template', template: 'Payment receipt', channel: 'email', active: true },
    { id: 'ar_4', name: 'Post-event review ask', trigger: 'booking-completed', action: 'send-template', template: 'Review request', channel: 'sms', active: false },
    { id: 'ar_5', name: 'Gallery ready alert', trigger: 'gallery-published', action: 'send-template', template: 'Gallery delivery', channel: 'email', active: true },
  ],

  conversations: [
    {
      id: 'cnv_1',
      contact: 'Nora Al-Farsi',
      channel: 'whatsapp',
      subject: 'Wedding final details',
      lastMessage: 'Perfect, see you on the day!',
      lastAt: '2026-12-20T10:30:00',
      unread: 1,
      messages: [
        { from: 'client', text: 'Hi! Quick question about the seating chart — can we move table 12 closer to the stage?', at: '2026-12-20T10:12:00' },
        { from: 'team', text: 'Absolutely — we\'ll update the layout and send a revised plan for approval by Friday.', at: '2026-12-20T10:20:00' },
        { from: 'client', text: 'Perfect, see you on the day!', at: '2026-12-20T10:30:00' },
      ],
    },
    {
      id: 'cnv_2',
      contact: 'Lumina Retail Group',
      channel: 'email',
      subject: 'Launch film — shot list',
      lastMessage: 'Approved — please proceed to editing.',
      lastAt: '2026-12-19T16:45:00',
      unread: 0,
      messages: [
        { from: 'team', text: 'Hi Rania, attached is the final shot list for the Jan 15 launch. Please confirm the product hero shots.', at: '2026-12-18T11:00:00' },
        { from: 'client', text: 'Looks great — approved, please proceed to editing.', at: '2026-12-19T16:45:00' },
      ],
    },
    {
      id: 'cnv_3',
      contact: 'Yusuf Ali',
      channel: 'sms',
      subject: 'Desert package confirmation',
      lastMessage: 'WedFlow: Your booking BK-1061 is pending confirmation.',
      lastAt: '2026-12-19T09:15:00',
      unread: 0,
      messages: [
        { from: 'system', text: 'WedFlow: Your booking BK-1061 is pending confirmation.', at: '2026-12-19T09:15:00' },
      ],
    },
    {
      id: 'cnv_4',
      contact: 'Cedar & Co. Law',
      channel: 'email',
      subject: 'Gala proposal questions',
      lastMessage: 'Can you include a drone package option?',
      lastAt: '2026-12-18T14:02:00',
      unread: 2,
      messages: [
        { from: 'client', text: 'Thanks for the proposal. Can you include a drone package option for the gala?', at: '2026-12-18T14:02:00' },
      ],
    },
    {
      id: 'cnv_5',
      contact: 'Sara & Omar Haddad',
      channel: 'whatsapp',
      subject: 'Album design preview',
      lastMessage: 'The album looks beautiful — approved!',
      lastAt: '2026-12-17T19:40:00',
      unread: 0,
      messages: [
        { from: 'team', text: 'Here is the album design preview — let us know your thoughts!', at: '2026-12-17T15:00:00' },
        { from: 'client', text: 'The album looks beautiful — approved!', at: '2026-12-17T19:40:00' },
      ],
    },
    {
      id: 'cnv_6',
      contact: 'Noor Events Agency',
      channel: 'email',
      subject: 'Iftar headcount update',
      lastMessage: 'Headcount confirmed at 300 guests.',
      lastAt: '2026-12-16T12:30:00',
      unread: 0,
      messages: [
        { from: 'client', text: 'Headcount confirmed at 300 guests.', at: '2026-12-16T12:30:00' },
      ],
    },
  ],
};
