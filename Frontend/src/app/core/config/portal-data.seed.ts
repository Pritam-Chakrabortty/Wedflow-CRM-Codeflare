import type { Row } from '../services/workspace-data.service';

/**
 * Mock seed data for the external portals (Phase 7).
 * Each persona sees only their own records — enforced by page config filters.
 */
export const PORTAL_SEED: Record<string, Row[]> = {
  /* ---------- Client portal (persona: Nora Al-Farsi) ---------- */

  'client-bookings': [
    { id: 'cb_1', ref: 'BK-2204', event: 'Engagement shoot — desert', date: '2026-12-28', time: '16:00', venue: 'Al Waha Desert Camp', status: 'confirmed', package: 'Signature' },
    { id: 'cb_2', ref: 'BK-2210', event: 'Wedding — Palace Ballroom', date: '2027-03-14', time: '17:00', venue: 'Grand Palace Hotel', status: 'confirmed', package: 'Bespoke' },
    { id: 'cb_3', ref: 'BK-2218', event: 'Birthday celebration', date: '2027-01-09', time: '19:00', venue: 'Client residence', status: 'pending', package: 'Essential' },
  ],

  'client-invoices': [
    { id: 'ci_1', ref: 'INV-3388', event: 'Engagement shoot', issued: '2026-12-12', due: '2027-01-11', amount: 45000, status: 'paid' },
    { id: 'ci_2', ref: 'INV-3420', event: 'Wedding — Palace Ballroom', issued: '2026-12-20', due: '2027-01-19', amount: 120000, status: 'sent' },
    { id: 'ci_3', ref: 'INV-3425', event: 'Birthday celebration', issued: '2026-12-22', due: '2027-01-21', amount: 18500, status: 'draft' },
  ],

  'client-payments': [
    { id: 'cp_1', ref: 'PAY-3388', invoice: 'INV-3388', amount: 22500, method: 'card', date: '2026-12-17', status: 'completed' },
    { id: 'cp_2', ref: 'PAY-3389', invoice: 'INV-3388', amount: 22500, method: 'card', date: '2026-12-17', status: 'completed' },
    { id: 'cp_3', ref: 'PAY-3420a', invoice: 'INV-3420', amount: 60000, method: 'bank-transfer', date: '—', status: 'pending' },
  ],

  'client-updates': [
    { id: 'cu_1', date: '2026-12-20', title: 'Seating chart draft ready', body: 'Your planner shared the first seating layout — review and approve in the Approvals tab.', type: 'action' },
    { id: 'cu_2', date: '2026-12-18', title: 'Vendor team confirmed', body: 'Catering, flowers and AV for the Palace wedding are all confirmed.', type: 'info' },
    { id: 'cu_3', date: '2026-12-15', title: 'Mood board v2 shared', body: 'New decor direction based on your Pinterest board — take a look in Galleries.', type: 'info' },
  ],

  'client-galleries': [
    { id: 'cg_1', title: 'Engagement shoot — selects', project: 'Desert engagement', photos: 148, cover: '#7d8f69', status: 'review', deliveredAt: '2026-12-19' },
    { id: 'cg_2', title: 'Save-the-dates session', project: 'Palace Wedding', photos: 64, cover: '#c9a86a', status: 'delivered', deliveredAt: '2026-12-10' },
    { id: 'cg_3', title: 'Venue walkthrough', project: 'Palace Wedding', photos: 32, cover: '#8fa3c8', status: 'delivered', deliveredAt: '2026-12-08' },
  ],

  'client-approvals': [
    { id: 'ca_1', title: 'Seating chart — final', type: 'document', amount: null, requestedAt: '2026-12-20', status: 'pending' },
    { id: 'ca_2', title: 'Menu tasting selections', type: 'document', amount: null, requestedAt: '2026-12-18', status: 'approved' },
    { id: 'ca_3', title: 'Additional decor upgrade', type: 'charge', amount: 4500, requestedAt: '2026-12-19', status: 'pending' },
    { id: 'ca_4', title: 'Album cover design', type: 'design', amount: null, requestedAt: '2026-12-15', status: 'approved' },
  ],

  'client-deliverables': [
    { id: 'cd_1', name: 'Engagement gallery — full res', project: 'Desert engagement', size: '1.2 GB', deliveredAt: '2026-12-19', status: 'available' },
    { id: 'cd_2', name: 'Save-the-date photos', project: 'Palace Wedding', size: '480 MB', deliveredAt: '2026-12-10', status: 'available' },
    { id: 'cd_3', name: 'Day-of highlight film', project: 'Palace Wedding', size: '850 MB', deliveredAt: '—', status: 'in-progress' },
  ],

  /* ---------- Freelancer portal (persona: Omar Farouk, videographer) ---------- */

  'freelancer-profile': [
    { id: 'fp_1', name: 'Omar Farouk', role: 'Senior Videographer', email: 'omar@wedflow.ae', phone: '+971 55 222 3344', rating: 4.9, projects: 34, skills: 'Cinema camera, gimbal, color grading', status: 'active' },
  ],

  'freelancer-requests': [
    { id: 'fr_1', client: 'Cedar & Co. Law', type: 'Event coverage', date: '2027-01-10', budget: 12000, status: 'new', message: 'Need a 2-person video team for the annual gala — 6 hours coverage.' },
    { id: 'fr_2', client: 'Noor Events Agency', type: 'Promo film', date: '2027-01-18', budget: 28000, status: 'new', message: '60-second brand film for Ramadan campaign — storyboard attached.' },
    { id: 'fr_3', client: 'The Artisan Hotel', type: 'Corporate event', date: '2026-12-29', budget: 9000, status: 'accepted', message: 'Year-end dinner coverage, single shooter OK.' },
  ],

  'freelancer-schedule': [
    { id: 'fs_1', date: '2026-12-23', event: 'Pre-wedding shoot — Sara & Omar', role: 'Lead shooter', callTime: '14:00', status: 'confirmed' },
    { id: 'fs_2', date: '2026-12-26', event: 'NYE gala — City Walk', role: 'Second shooter', callTime: '18:00', status: 'confirmed' },
    { id: 'fs_3', date: '2026-12-28', event: 'Desert engagement — Nora', role: 'Lead shooter', callTime: '15:30', status: 'confirmed' },
    { id: 'fs_4', date: '2027-01-05', event: 'Cedar gala (pending)', role: 'Lead shooter', callTime: '16:00', status: 'tentative' },
  ],

  'freelancer-payments': [
    { id: 'fpay_1', project: 'Al Noor Ramadan film', period: 'Milestone 2 — rough cut', amount: 15500, status: 'paid', dueDate: '2026-12-15' },
    { id: 'fpay_2', project: 'Al Noor Ramadan film', period: 'Milestone 3 — final delivery', amount: 15500, status: 'pending', dueDate: '2027-01-10' },
    { id: 'fpay_3', project: 'Pre-wedding — Sara & Omar', period: 'Shoot fee', amount: 8000, status: 'pending', dueDate: '2026-12-30' },
  ],

  /* ---------- Vendor portal (persona: City Walk Events) ---------- */

  'vendor-orders': [
    { id: 'vo_1', event: 'NYE gala — Palace Ballroom', items: 'AV package, lighting rig, staging', total: 38500, status: 'confirmed', date: '2026-12-31' },
    { id: 'vo_2', event: 'Pre-wedding — Sara & Omar', items: 'Photo backdrop, furniture set', total: 6200, status: 'in-progress', date: '2026-12-23' },
    { id: 'vo_3', event: 'Corporate iftar — Noor Events', items: 'Sound system, podium', total: 9800, status: 'delivered', date: '2026-12-16' },
  ],

  'vendor-assignments': [
    { id: 'va_1', event: 'NYE gala — Palace Ballroom', role: 'AV & lighting lead', date: '2026-12-31', callTime: '14:00', status: 'confirmed' },
    { id: 'va_2', event: 'Engagement — desert camp', role: 'Sound support', date: '2026-12-28', callTime: '15:00', status: 'confirmed' },
    { id: 'va_3', event: 'Birthday — private residence', role: 'Lighting only', date: '2027-01-09', callTime: '17:00', status: 'tentative' },
  ],

  'vendor-contracts': [
    { id: 'vc_1', ref: 'CTR-880', title: 'Master service agreement 2026', signedAt: '2026-01-05', status: 'active' },
    { id: 'vc_2', ref: 'CTR-912', title: 'NYE gala event contract', signedAt: '2026-12-10', status: 'active' },
    { id: 'vc_3', ref: 'CTR-940', title: 'Q1 2027 preferred vendor terms', signedAt: '—', status: 'pending' },
  ],

  'vendor-quotations': [
    { id: 'vq_1', ref: 'VQ-441', client: 'Cedar & Co. Law', event: 'Annual gala', total: 22000, status: 'accepted', submittedAt: '2026-12-12' },
    { id: 'vq_2', ref: 'VQ-455', client: 'Noor Events Agency', event: 'Ramadan iftar series', total: 34000, status: 'sent', submittedAt: '2026-12-18' },
    { id: 'vq_3', ref: 'VQ-460', client: 'Lumina Retail', event: 'Product launch', total: 18500, status: 'draft', submittedAt: '—' },
  ],

  'vendor-schedule': [
    { id: 'vs_1', event: 'NYE gala — Palace Ballroom', loadIn: '2026-12-31 14:00', strike: '2027-01-01 02:00', status: 'confirmed' },
    { id: 'vs_2', event: 'Engagement — desert camp', loadIn: '2026-12-28 15:00', strike: '2026-12-28 21:00', status: 'confirmed' },
    { id: 'vs_3', event: 'Birthday — private residence', loadIn: '2027-01-09 17:00', strike: '2027-01-10 01:00', status: 'tentative' },
  ],

  'vendor-payouts': [
    { id: 'vpay_1', order: 'VO-2026-118', event: 'Corporate iftar', amount: 9800, status: 'paid', paidAt: '2026-12-18' },
    { id: 'vpay_2', order: 'VO-2026-121', event: 'NYE gala (50% deposit)', amount: 19250, status: 'pending', paidAt: '—' },
    { id: 'vpay_3', order: 'VO-2026-119', event: 'Pre-wedding backdrop', amount: 3100, status: 'pending', paidAt: '—' },
  ],
};
