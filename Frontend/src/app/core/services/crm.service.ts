import { Injectable, signal } from '@angular/core';
import type {
  Booking,
  Client,
  Contact,
  Contract,
  FollowUp,
  Lead,
  Project,
  Quotation,
  ServicePackage,
  TimelineEvent,
} from '../models/crm.models';

const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms));
const uid = (p: string) => p + '_' + Math.random().toString(36).slice(2, 8);

/* ============================ Seed data ============================ */

const SEED_LEADS: Lead[] = [
  { id: 'lead_1', name: 'Nora Al-Farsi', company: 'Al-Farsi Holdings', email: 'nora@alfarsi.ae', phone: '+971 50 123 4567', source: 'referral', eventType: 'Luxury Wedding', budget: 120000, eventDate: '2026-12-28', status: 'proposal', priority: 'hot', assignedTo: 'Ava Rose', createdAt: '2026-11-28', lastContactAt: '2026-12-18', notes: 'Prefers indoor ballroom + drone coverage.' },
  { id: 'lead_2', name: 'Karim Mansour', email: 'karim.m@gmail.com', source: 'instagram', eventType: 'Engagement Shoot', budget: 8000, status: 'new', priority: 'warm', createdAt: '2026-12-15' },
  { id: 'lead_3', name: 'Lumina Retail Group', company: 'Lumina Retail', email: 'events@luminaretail.com', source: 'website', eventType: 'Product Launch', budget: 95000, eventDate: '2027-01-15', status: 'qualified', priority: 'hot', assignedTo: 'Omar Farouk', createdAt: '2026-12-10', lastContactAt: '2026-12-19', notes: 'Needs staging + lighting + film.' },
  { id: 'lead_4', name: 'Sara & Omar Haddad', email: 'sara.omar@mail.com', source: 'walk-in', eventType: 'Pre-Wedding Shoot', budget: 12000, eventDate: '2027-01-12', status: 'won', priority: 'hot', createdAt: '2026-12-01', lastContactAt: '2026-12-17' },
  { id: 'lead_5', name: 'Noor Events Agency', company: 'Noor Events', email: 'hello@noorevents.com', source: 'partner', eventType: 'Corporate Gala', budget: 60000, status: 'contacted', priority: 'warm', assignedTo: 'Lina Nasser', createdAt: '2026-12-05', lastContactAt: '2026-12-16' },
  { id: 'lead_6', name: 'Fatima Zayed', email: 'fatima.z@outlook.com', source: 'website', eventType: 'Birthday Party', budget: 15000, status: 'new', priority: 'cold', createdAt: '2026-12-18' },
  { id: 'lead_7', name: 'The Artisan Hotel', company: 'Artisan Hotels', email: 'fnb@artisanhotel.com', source: 'partner', eventType: 'Wedding Venue Package', budget: 45000, status: 'qualified', priority: 'warm', assignedTo: 'Maya Chen', createdAt: '2026-11-30', lastContactAt: '2026-12-14' },
  { id: 'lead_8', name: 'Yusuf Ali', email: 'yusuf.ali@mail.com', source: 'repeat', eventType: 'Anniversary Dinner', budget: 22000, status: 'proposal', priority: 'warm', createdAt: '2026-12-08', lastContactAt: '2026-12-15' },
  { id: 'lead_9', name: 'Cedar & Co. Law', company: 'Cedar & Co.', email: 'office@cedarco.com', source: 'referral', eventType: 'Annual Gala', budget: 75000, status: 'contacted', priority: 'hot', assignedTo: 'Ava Rose', createdAt: '2026-12-02', lastContactAt: '2026-12-13' },
  { id: 'lead_10', name: 'Huda Rahman', email: 'huda.r@gmail.com', source: 'instagram', eventType: 'Baby Shower', budget: 9000, status: 'lost', priority: 'cold', createdAt: '2026-11-25', lastContactAt: '2026-12-01', notes: 'Chose competitor on price.' },
];

const SEED_CLIENTS: Client[] = [
  { id: 'cli_1', name: 'Nora Al-Farsi', type: 'individual', email: 'nora@alfarsi.ae', phone: '+971 50 123 4567', city: 'Dubai', tags: ['VIP', 'Wedding'], status: 'active', totalSpent: 184000, bookingsCount: 3, createdAt: '2025-03-14' },
  { id: 'cli_2', name: 'Lumina Retail Group', type: 'company', email: 'events@luminaretail.com', phone: '+971 4 555 0199', city: 'Dubai Media City', tags: ['Corporate'], status: 'active', totalSpent: 326000, bookingsCount: 7, createdAt: '2024-08-02' },
  { id: 'cli_3', name: 'Sara & Omar Haddad', type: 'individual', email: 'sara.omar@mail.com', phone: '+971 55 987 6543', city: 'Jumeirah', tags: ['Wedding'], status: 'active', totalSpent: 42000, bookingsCount: 2, createdAt: '2026-06-21' },
  { id: 'cli_4', name: 'The Artisan Hotel', type: 'company', email: 'fnb@artisanhotel.com', city: 'Downtown Dubai', tags: ['Venue', 'Corporate'], status: 'active', totalSpent: 510000, bookingsCount: 12, createdAt: '2023-11-05' },
  { id: 'cli_5', name: 'Noor Events Agency', type: 'company', email: 'hello@noorevents.com', city: 'Abu Dhabi', tags: ['Partner'], status: 'active', totalSpent: 98000, bookingsCount: 4, createdAt: '2025-01-19' },
  { id: 'cli_6', name: 'Yusuf Ali', type: 'individual', email: 'yusuf.ali@mail.com', city: 'Sharjah', tags: ['VIP'], status: 'active', totalSpent: 156000, bookingsCount: 5, createdAt: '2024-05-30' },
  { id: 'cli_7', name: 'Cedar & Co. Law', type: 'company', email: 'office@cedarco.com', city: 'DIFC', tags: ['Corporate'], status: 'lead', totalSpent: 0, bookingsCount: 0, createdAt: '2026-11-02' },
  { id: 'cli_8', name: 'Amara Venue Partners', type: 'company', email: 'bookings@amaravp.com', city: 'Palm Jumeirah', tags: ['Venue', 'Partner'], status: 'inactive', totalSpent: 210000, bookingsCount: 6, createdAt: '2023-04-11' },
];

const SEED_CONTACTS: Contact[] = [
  { id: 'ctc_1', clientId: 'cli_1', name: 'Nora Al-Farsi', role: 'Client', email: 'nora@alfarsi.ae', phone: '+971 50 123 4567', isPrimary: true },
  { id: 'ctc_2', clientId: 'cli_1', name: 'Khalid Al-Farsi', role: 'Father of bride', email: 'khalid@alfarsi.ae', phone: '+971 50 222 3344', isPrimary: false },
  { id: 'ctc_3', clientId: 'cli_2', name: 'Rania Khoury', role: 'Marketing Director', email: 'rania@luminaretail.com', phone: '+971 4 555 0100', isPrimary: true },
  { id: 'ctc_4', clientId: 'cli_2', name: 'Finance Dept.', role: 'Accounts', email: 'finance@luminaretail.com', isPrimary: false },
  { id: 'ctc_5', clientId: 'cli_3', name: 'Sara Haddad', role: 'Bride', email: 'sara.omar@mail.com', phone: '+971 55 987 6543', isPrimary: true },
  { id: 'ctc_6', clientId: 'cli_3', name: 'Omar Haddad', role: 'Groom', email: 'omar.haddad@mail.com', isPrimary: false },
  { id: 'ctc_7', clientId: 'cli_4', name: 'Events Team', role: 'Venue management', email: 'fnb@artisanhotel.com', isPrimary: true },
  { id: 'ctc_8', clientId: 'cli_6', name: 'Yusuf Ali', role: 'Client', email: 'yusuf.ali@mail.com', phone: '+971 52 444 8899', isPrimary: true },
];

const SEED_FOLLOWUPS: FollowUp[] = [
  { id: 'fu_1', title: 'Send revised palace wedding proposal', clientId: 'cli_1', leadId: 'lead_1', dueDate: '2026-12-21', status: 'pending', assignee: 'Ava Rose', notes: 'Include drone + fireworks options.' },
  { id: 'fu_2', title: 'Confirm catering headcount for Iftar', clientId: 'cli_5', dueDate: '2026-12-22', status: 'pending', assignee: 'Lina Nasser' },
  { id: 'fu_3', title: 'Follow up on Lumina launch film quote', clientId: 'cli_2', leadId: 'lead_3', dueDate: '2026-12-20', status: 'overdue', assignee: 'Omar Farouk', notes: 'Second follow-up — propose call this week.' },
  { id: 'fu_4', title: 'Album design review call', clientId: 'cli_3', dueDate: '2026-12-19', status: 'done', assignee: 'Maya Chen' },
  { id: 'fu_5', title: 'Collect signed venue contract', clientId: 'cli_4', dueDate: '2026-12-25', status: 'pending', assignee: 'Ava Rose' },
  { id: 'fu_6', title: 'Request testimonial from Yusuf Ali', clientId: 'cli_6', dueDate: '2026-12-23', status: 'pending', assignee: 'Maya Chen' },
];

const SEED_PROJECTS: Project[] = [
  { id: 'prj_1', name: 'Nora & Fahad — Palace Wedding', clientId: 'cli_1', clientName: 'Nora Al-Farsi', category: 'luxury-planner', status: 'in-progress', startDate: '2026-12-20', endDate: '2026-12-28', budget: 185000, spent: 142000, progress: 68, manager: 'Ava Rose', tasksTotal: 42, tasksDone: 29 },
  { id: 'prj_2', name: 'Lumina Product Launch Film', clientId: 'cli_2', clientName: 'Lumina Retail Group', category: 'videography', status: 'planning', startDate: '2027-01-05', endDate: '2027-01-20', budget: 78000, spent: 12000, progress: 15, manager: 'Omar Farouk', tasksTotal: 24, tasksDone: 4 },
  { id: 'prj_3', name: 'Al Noor Ramadan Iftar', clientId: 'cli_5', clientName: 'Noor Events Agency', category: 'production', status: 'in-progress', startDate: '2026-12-10', endDate: '2027-01-09', budget: 64000, spent: 41000, progress: 52, manager: 'Lina Nasser', tasksTotal: 31, tasksDone: 16 },
  { id: 'prj_4', name: 'Sara & Omar Pre-Wedding Shoot', clientId: 'cli_3', clientName: 'Sara & Omar Haddad', category: 'wedding-studio', status: 'completed', startDate: '2027-01-10', endDate: '2027-01-14', budget: 15000, spent: 13800, progress: 100, manager: 'Maya Chen', tasksTotal: 12, tasksDone: 12 },
  { id: 'prj_5', name: 'Corporate Gala — Staging & Lighting', clientId: 'cli_2', clientName: 'Lumina Retail Group', category: 'production', status: 'on-hold', startDate: '2027-01-15', endDate: '2027-01-17', budget: 55000, spent: 8000, progress: 10, manager: 'Lina Nasser', tasksTotal: 20, tasksDone: 2 },
  { id: 'prj_6', name: 'Desert Tent Package — 3 Days', clientId: 'cli_6', clientName: 'Yusuf Ali', category: 'rental', status: 'planning', startDate: '2027-01-20', endDate: '2027-01-23', budget: 28000, spent: 3000, progress: 8, manager: 'Karim Haddad', tasksTotal: 18, tasksDone: 1 },
];

const SEED_BOOKINGS: Booking[] = [
  { id: 'bk_1', ref: 'BK-1042', clientName: 'Nora Al-Farsi', clientEmail: 'nora@alfarsi.ae', service: 'Full Wedding Package', category: 'luxury-planner', date: '2026-12-28', time: '16:00', status: 'confirmed', amount: 185000, location: 'Jumeirah Beach Hotel', guests: 220, notes: 'Ceremony + reception + drone.' },
  { id: 'bk_2', ref: 'BK-1051', clientName: 'Lumina Retail Group', clientEmail: 'events@luminaretail.com', service: 'Product Launch Film', category: 'videography', date: '2027-01-15', time: '09:30', status: 'pending', amount: 78000, location: 'Dubai Media City', guests: 150 },
  { id: 'bk_3', ref: 'BK-1055', clientName: 'Noor Events Agency', service: 'Ramadan Iftar Production', category: 'production', date: '2027-01-09', time: '18:30', status: 'confirmed', amount: 64000, location: 'City Walk', guests: 300 },
  { id: 'bk_4', ref: 'BK-1058', clientName: 'Sara & Omar Haddad', clientEmail: 'sara.omar@mail.com', service: 'Pre-Wedding Shoot', category: 'wedding-studio', date: '2027-01-12', time: '07:00', status: 'confirmed', amount: 15000, location: 'Al Fahidi Historical District', guests: 4 },
  { id: 'bk_5', ref: 'BK-1061', clientName: 'Yusuf Ali', clientEmail: 'yusuf.ali@mail.com', service: 'Desert Tent Package', category: 'rental', date: '2027-01-22', time: 'All day', status: 'pending', amount: 28000, location: 'Arabian Ranches', guests: 40 },
  { id: 'bk_6', ref: 'BK-1039', clientName: 'The Artisan Hotel', service: 'Venue Buyout — New Year Gala', category: 'venue', date: '2026-12-31', time: '20:00', status: 'completed', amount: 95000, location: 'Artisan Grand Ballroom', guests: 400 },
  { id: 'bk_7', ref: 'BK-1063', clientName: 'Fatima Zayed', service: 'Birthday Party Package', category: 'luxury-planner', date: '2027-01-18', time: '19:00', status: 'cancelled', amount: 15000, location: 'Private Villa, Emirates Hills', guests: 60 },
  { id: 'bk_8', ref: 'BK-1064', clientName: 'Cedar & Co. Law', service: 'Annual Gala — Full Production', category: 'production', date: '2027-02-14', time: '18:00', status: 'pending', amount: 75000, location: 'DIFC Gate Building', guests: 250 },
];

const SEED_SERVICES: ServicePackage[] = [
  { id: 'svc_1', name: 'Full Wedding Package', category: 'luxury-planner', description: 'Ceremony, reception, décor, coordination and planning.', price: 95000, unit: 'flat', popular: true, active: true },
  { id: 'svc_2', name: 'Day-of Coordination', category: 'luxury-planner', description: 'On-the-day planner managing vendors and timeline.', price: 18000, unit: 'flat', active: true },
  { id: 'svc_3', name: 'Wedding Film', category: 'videography', description: 'Cinematic highlight film + same-day edit.', price: 12000, unit: 'flat', popular: true, active: true },
  { id: 'svc_4', name: 'Event Videography', category: 'videography', description: 'Multi-cam coverage, 4K delivery.', price: 450, unit: 'per-hour', durationHours: 6, active: true },
  { id: 'svc_5', name: 'Stage & Lighting Rig', category: 'production', description: 'Truss, moving heads, haze, tech crew.', price: 38000, unit: 'flat', popular: true, active: true },
  { id: 'svc_6', name: 'Sound System', category: 'production', description: 'Line array + DJ + technician.', price: 6500, unit: 'per-hour', active: true },
  { id: 'svc_7', name: 'Wedding Photography', category: 'wedding-studio', description: 'Two photographers, 500+ edited photos.', price: 18000, unit: 'flat', popular: true, active: true },
  { id: 'svc_8', name: 'Photo Album Design', category: 'wedding-studio', description: 'Layflat album, premium materials.', price: 4500, unit: 'flat', active: true },
  { id: 'svc_9', name: 'Furniture Rental Package', category: 'rental', description: 'Tables, chairs, lounge sets for 100 guests.', price: 9500, unit: 'flat', active: true },
  { id: 'svc_10', name: 'Décor & Florals', category: 'rental', description: 'Arches, centrepieces, lighting props.', price: 120, unit: 'per-guest', active: true },
  { id: 'svc_11', name: 'Venue Buyout', category: 'venue', description: 'Full venue hire, 12 hours, in-house AV.', price: 85000, unit: 'flat', active: true },
  { id: 'svc_12', name: 'Site Visit & Consultation', category: 'venue', description: 'Guided tour + floor plan review.', price: 500, unit: 'flat', active: true },
];

const SEED_QUOTATIONS: Quotation[] = [
  { id: 'qt_1', ref: 'QT-2041', clientName: 'Nora Al-Farsi', clientEmail: 'nora@alfarsi.ae', eventType: 'Luxury Wedding', items: [ { description: 'Full Wedding Package', qty: 1, unitPrice: 95000 }, { description: 'Drone Cinematography', qty: 1, unitPrice: 8500 }, { description: 'Fireworks Finale', qty: 1, unitPrice: 12000 }, { description: 'Photo Album Design', qty: 1, unitPrice: 4500 } ], status: 'sent', validUntil: '2027-01-05', createdAt: '2026-12-15', discountPct: 5 },
  { id: 'qt_2', ref: 'QT-2044', clientName: 'Lumina Retail Group', clientEmail: 'events@luminaretail.com', eventType: 'Product Launch', items: [ { description: 'Stage & Lighting Rig', qty: 1, unitPrice: 38000 }, { description: 'Sound System', qty: 8, unitPrice: 6500 }, { description: 'Event Videography', qty: 8, unitPrice: 450 }, { description: 'Day-of Coordination', qty: 1, unitPrice: 18000 } ], status: 'draft', validUntil: '2027-01-10', createdAt: '2026-12-18' },
  { id: 'qt_3', ref: 'QT-2036', clientName: 'Sara & Omar Haddad', clientEmail: 'sara.omar@mail.com', eventType: 'Pre-Wedding Shoot', items: [ { description: 'Wedding Photography', qty: 1, unitPrice: 18000 }, { description: 'Photo Album Design', qty: 1, unitPrice: 4500 } ], status: 'accepted', validUntil: '2026-12-30', createdAt: '2026-12-05' },
  { id: 'qt_4', ref: 'QT-2030', clientName: 'Yusuf Ali', clientEmail: 'yusuf.ali@mail.com', eventType: 'Anniversary Dinner', items: [ { description: 'Décor & Florals', qty: 80, unitPrice: 120 }, { description: 'Furniture Rental Package', qty: 1, unitPrice: 9500 } ], status: 'declined', validUntil: '2026-12-20', createdAt: '2026-11-28', notes: 'Client wanted lower décor budget.' },
  { id: 'qt_5', ref: 'QT-2048', clientName: 'Cedar & Co. Law', clientEmail: 'office@cedarco.com', eventType: 'Annual Gala', items: [ { description: 'Stage & Lighting Rig', qty: 1, unitPrice: 38000 }, { description: 'Sound System', qty: 10, unitPrice: 6500 }, { description: 'Day-of Coordination', qty: 1, unitPrice: 18000 }, { description: 'Event Videography', qty: 10, unitPrice: 450 } ], status: 'draft', validUntil: '2027-01-25', createdAt: '2026-12-19' },
];

const SEED_CONTRACTS: Contract[] = [
  { id: 'ct_1', ref: 'CTR-1102', clientName: 'Nora Al-Farsi', projectName: 'Palace Wedding', type: 'Service Agreement', status: 'signed', value: 129500, sentDate: '2026-12-10', signedDate: '2026-12-14' },
  { id: 'ct_2', ref: 'CTR-1105', clientName: 'Lumina Retail Group', projectName: 'Product Launch Film', type: 'Service Agreement', status: 'sent', value: 78000, sentDate: '2026-12-17' },
  { id: 'ct_3', ref: 'CTR-1098', clientName: 'Sara & Omar Haddad', projectName: 'Pre-Wedding Shoot', type: 'Photography Contract', status: 'signed', value: 22500, sentDate: '2026-12-02', signedDate: '2026-12-05' },
  { id: 'ct_4', ref: 'CTR-1110', clientName: 'Noor Events Agency', projectName: 'Ramadan Iftar', type: 'Production Agreement', status: 'sent', value: 64000, sentDate: '2026-12-19' },
  { id: 'ct_5', ref: 'CTR-1090', clientName: 'Yusuf Ali', projectName: 'Anniversary Dinner', type: 'Rental Agreement', status: 'expired', value: 28000, sentDate: '2026-11-20' },
  { id: 'ct_6', ref: 'CTR-1112', clientName: 'Cedar & Co. Law', projectName: 'Annual Gala', type: 'Service Agreement', status: 'draft', value: 75000, sentDate: '2026-12-20' },
];

const SEED_TIMELINE: TimelineEvent[] = [
  { id: 'tl_1', date: '2026-12-20T09:00:00', title: 'Final timeline locked', description: 'Palace Wedding — all vendors confirmed.', type: 'milestone', actor: 'Ava Rose' },
  { id: 'tl_2', date: '2026-12-19T15:30:00', title: 'Contract sent to Lumina Retail', description: 'CTR-1105 · AED 78,000.', type: 'communication', actor: 'Omar Farouk' },
  { id: 'tl_3', date: '2026-12-19T11:00:00', title: 'Payment received — AED 12,500', description: 'From Lumen Retail Group · INV-3391.', type: 'payment', actor: 'Finance' },
  { id: 'tl_4', date: '2026-12-18T14:20:00', title: '48 photos uploaded', description: 'Pre-wedding gallery ready for client selection.', type: 'project', actor: 'Maya Chen' },
  { id: 'tl_5', date: '2026-12-17T10:00:00', title: 'New lead: Cedar & Co. Law', description: 'Annual Gala · AED 75,000 budget.', type: 'lead', actor: 'System' },
  { id: 'tl_6', date: '2026-12-16T16:45:00', title: 'Booking BK-1058 confirmed', description: 'Sara & Omar pre-wedding shoot · Jan 12.', type: 'booking', actor: 'Ava Rose' },
  { id: 'tl_7', date: '2026-12-15T09:30:00', title: 'Quotation QT-2041 sent', description: 'Nora Al-Farsi · AED 129,500 incl. 5% discount.', type: 'communication', actor: 'Ava Rose' },
  { id: 'tl_8', date: '2026-12-14T13:00:00', title: 'Contract CTR-1102 signed', description: 'Palace Wedding service agreement.', type: 'milestone', actor: 'Nora Al-Farsi' },
];

/* ============================ Service ============================ */

@Injectable({ providedIn: 'root' })
export class CrmService {
  /* ----- state ----- */
  readonly leads = signal<Lead[]>(SEED_LEADS);
  readonly clients = signal<Client[]>(SEED_CLIENTS);
  readonly contacts = signal<Contact[]>(SEED_CONTACTS);
  readonly followUps = signal<FollowUp[]>(SEED_FOLLOWUPS);
  readonly projects = signal<Project[]>(SEED_PROJECTS);
  readonly bookings = signal<Booking[]>(SEED_BOOKINGS);
  readonly services = signal<ServicePackage[]>(SEED_SERVICES);
  readonly quotations = signal<Quotation[]>(SEED_QUOTATIONS);
  readonly contracts = signal<Contract[]>(SEED_CONTRACTS);
  readonly timeline = signal<TimelineEvent[]>(SEED_TIMELINE);

  /* ----- generic helpers ----- */

  private async mutate<T>(list: ReturnType<typeof signal<T[]>>, fn: (rows: T[]) => T[]): Promise<void> {
    await delay();
    list.update(fn);
  }

  /* ----- leads ----- */

  async addLead(lead: Omit<Lead, 'id' | 'createdAt'>): Promise<Lead> {
    await delay();
    const created: Lead = { ...lead, id: uid('lead'), createdAt: new Date().toISOString().slice(0, 10) };
    this.leads.update((l) => [created, ...l]);
    return created;
  }

  async updateLead(id: string, patch: Partial<Lead>): Promise<void> {
    await this.mutate(this.leads, (l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  }

  async moveLead(id: string, status: Lead['status']): Promise<void> {
    await this.updateLead(id, { status, lastContactAt: new Date().toISOString().slice(0, 10) });
  }

  async deleteLead(id: string): Promise<void> {
    await this.mutate(this.leads, (l) => l.filter((x) => x.id !== id));
  }

  /* ----- clients ----- */

  async addClient(client: Omit<Client, 'id' | 'createdAt' | 'totalSpent' | 'bookingsCount'>): Promise<Client> {
    await delay();
    const created: Client = { ...client, id: uid('cli'), createdAt: new Date().toISOString().slice(0, 10), totalSpent: 0, bookingsCount: 0 };
    this.clients.update((l) => [created, ...l]);
    return created;
  }

  async updateClient(id: string, patch: Partial<Client>): Promise<void> {
    await this.mutate(this.clients, (l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  }

  async deleteClient(id: string): Promise<void> {
    await this.mutate(this.clients, (l) => l.filter((x) => x.id !== id));
  }

  clientById(id: string): Client | undefined {
    return this.clients().find((c) => c.id === id);
  }

  /* ----- contacts ----- */

  async addContact(contact: Omit<Contact, 'id'>): Promise<void> {
    await delay();
    this.contacts.update((l) => [...l, { ...contact, id: uid('ctc') }]);
  }

  async deleteContact(id: string): Promise<void> {
    await this.mutate(this.contacts, (l) => l.filter((x) => x.id !== id));
  }

  /* ----- follow-ups ----- */

  async addFollowUp(fu: Omit<FollowUp, 'id'>): Promise<void> {
    await delay();
    this.followUps.update((l) => [{ ...fu, id: uid('fu') }, ...l]);
  }

  async setFollowUpStatus(id: string, status: FollowUp['status']): Promise<void> {
    await this.mutate(this.followUps, (l) => l.map((x) => (x.id === id ? { ...x, status } : x)));
  }

  async deleteFollowUp(id: string): Promise<void> {
    await this.mutate(this.followUps, (l) => l.filter((x) => x.id !== id));
  }

  /* ----- projects ----- */

  async addProject(p: Omit<Project, 'id'>): Promise<void> {
    await delay();
    this.projects.update((l) => [{ ...p, id: uid('prj') }, ...l]);
  }

  async updateProject(id: string, patch: Partial<Project>): Promise<void> {
    await this.mutate(this.projects, (l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  }

  async deleteProject(id: string): Promise<void> {
    await this.mutate(this.projects, (l) => l.filter((x) => x.id !== id));
  }

  projectById(id: string): Project | undefined {
    return this.projects().find((p) => p.id === id);
  }

  /* ----- bookings ----- */

  async addBooking(b: Omit<Booking, 'id' | 'ref'>): Promise<Booking> {
    await delay();
    const ref = 'BK-' + (1065 + this.bookings().length);
    const created: Booking = { ...b, id: uid('bk'), ref };
    this.bookings.update((l) => [created, ...l]);
    return created;
  }

  async updateBooking(id: string, patch: Partial<Booking>): Promise<void> {
    await this.mutate(this.bookings, (l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  }

  async deleteBooking(id: string): Promise<void> {
    await this.mutate(this.bookings, (l) => l.filter((x) => x.id !== id));
  }

  bookingById(id: string): Booking | undefined {
    return this.bookings().find((b) => b.id === id);
  }

  /* ----- services ----- */

  async addService(s: Omit<ServicePackage, 'id'>): Promise<void> {
    await delay();
    this.services.update((l) => [{ ...s, id: uid('svc') }, ...l]);
  }

  async updateService(id: string, patch: Partial<ServicePackage>): Promise<void> {
    await this.mutate(this.services, (l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  }

  async deleteService(id: string): Promise<void> {
    await this.mutate(this.services, (l) => l.filter((x) => x.id !== id));
  }

  /* ----- quotations ----- */

  async addQuotation(q: Omit<Quotation, 'id' | 'ref' | 'createdAt'>): Promise<Quotation> {
    await delay();
    const ref = 'QT-' + (2050 + this.quotations().length);
    const created: Quotation = { ...q, id: uid('qt'), ref, createdAt: new Date().toISOString().slice(0, 10) };
    this.quotations.update((l) => [created, ...l]);
    return created;
  }

  async updateQuotation(id: string, patch: Partial<Quotation>): Promise<void> {
    await this.mutate(this.quotations, (l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  }

  async deleteQuotation(id: string): Promise<void> {
    await this.mutate(this.quotations, (l) => l.filter((x) => x.id !== id));
  }

  quotationTotal(q: Quotation): number {
    const sub = q.items.reduce((s, i) => s + i.qty * i.unitPrice, 0);
    return Math.round(sub * (1 - (q.discountPct ?? 0) / 100));
  }

  /* ----- contracts ----- */

  async addContract(c: Omit<Contract, 'id' | 'ref'>): Promise<void> {
    await delay();
    const ref = 'CTR-' + (1115 + this.contracts().length);
    this.contracts.update((l) => [{ ...c, id: uid('ct'), ref }, ...l]);
  }

  async updateContract(id: string, patch: Partial<Contract>): Promise<void> {
    await this.mutate(this.contracts, (l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  }

  async deleteContract(id: string): Promise<void> {
    await this.mutate(this.contracts, (l) => l.filter((x) => x.id !== id));
  }
}
