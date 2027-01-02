import { Injectable, signal } from '@angular/core';
import { OPS_SEED } from '../config/ops-data.seed';
import { PORTAL_SEED } from '../config/portal-data.seed';

export type Row = Record<string, unknown>;

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));
const uid = (p: string) => p + '_' + Math.random().toString(36).slice(2, 8);

/* ------------------------------------------------------------------ */
/* Seed data — one collection per workspace module entity.             */
/* ------------------------------------------------------------------ */

const SEED: Record<string, Row[]> = {
  /* ---------- Luxury Planner ---------- */
  'planner-events': [
    { id: 'pe_1', name: 'Nora & Fahad Palace Wedding', client: 'Nora Al-Farsi', stage: 'executed', date: '2026-12-28', guests: 220, budget: 185000, spent: 171000, planner: 'Ava Rose' },
    { id: 'pe_2', name: 'Cedar & Co. Annual Gala', client: 'Cedar & Co. Law', stage: 'planning', date: '2027-02-14', guests: 250, budget: 75000, spent: 8200, planner: 'Omar Farouk' },
    { id: 'pe_3', name: 'Al Noor Ramadan Iftar', client: 'Noor Events Agency', stage: 'design', date: '2027-01-09', guests: 300, budget: 64000, spent: 41000, planner: 'Lina Nasser' },
    { id: 'pe_4', name: 'Fatima 30th Birthday', client: 'Fatima Zayed', stage: 'confirmed', date: '2027-01-18', guests: 60, budget: 15000, spent: 3000, planner: 'Ava Rose' },
    { id: 'pe_5', name: 'Artisan NYE Gala', client: 'The Artisan Hotel', stage: 'executed', date: '2026-12-31', guests: 400, budget: 95000, spent: 88000, planner: 'Maya Chen' },
  ],
  'planner-guests': [
    { id: 'pg_1', name: 'Khalid Al-Farsi', event: 'Nora & Fahad Palace Wedding', table: 'T12 · VIP', meal: 'Gourmet', status: 'confirmed', vip: true },
    { id: 'pg_2', name: 'Reem Mansour', event: 'Nora & Fahad Palace Wedding', table: 'T04', meal: 'Standard', status: 'confirmed', vip: false },
    { id: 'pg_3', name: 'Dina El-Sayed', event: 'Nora & Fahad Palace Wedding', table: '—', meal: 'Vegetarian', status: 'pending', vip: false },
    { id: 'pg_4', name: 'Omar Haddad', event: 'Nora & Fahad Palace Wedding', table: 'T07', meal: 'Standard', status: 'declined', vip: false },
    { id: 'pg_5', name: 'Sara Haddad', event: 'Nora & Fahad Palace Wedding', table: 'T02 · Wedding party', meal: 'Premium', status: 'confirmed', vip: true },
    { id: 'pg_6', name: 'James Whitfield', event: 'Cedar & Co. Annual Gala', table: 'T18', meal: 'Standard', status: 'confirmed', vip: false },
  ],
  'planner-rsvps': [
    { id: 'pr_1', guest: 'Nora Al-Farsi', event: 'Nora & Fahad Palace Wedding', side: 'Bride', status: 'accepted', respondedAt: '2026-12-10' },
    { id: 'pr_2', guest: 'Khalid Al-Farsi', event: 'Nora & Fahad Palace Wedding', side: 'Family', status: 'accepted', respondedAt: '2026-12-11' },
    { id: 'pr_3', guest: 'Rania Khoury', event: 'Nora & Fahad Palace Wedding', side: 'Friends', status: 'pending', respondedAt: '' },
    { id: 'pr_4', guest: 'Dina El-Sayed', event: 'Nora & Fahad Palace Wedding', side: 'Friends', status: 'pending', respondedAt: '' },
    { id: 'pr_5', guest: 'Omar Haddad', event: 'Nora & Fahad Palace Wedding', side: 'Family', status: 'declined', respondedAt: '2026-12-08' },
    { id: 'pr_6', guest: 'James Whitfield', event: 'Cedar & Co. Annual Gala', side: 'Guest', status: 'accepted', respondedAt: '2026-12-15' },
  ],
  'planner-budget': [
    { id: 'pb_1', event: 'Nora & Fahad Palace Wedding', category: 'Venue', item: 'Palace hire — full day', estimated: 60000, actual: 60000 },
    { id: 'pb_2', event: 'Nora & Fahad Palace Wedding', category: 'Catering', item: '220 guests · 3-course', estimated: 48000, actual: 51500 },
    { id: 'pb_3', event: 'Nora & Fahad Palace Wedding', category: 'Décor', item: 'Floral arches + centrepieces', estimated: 35000, actual: 38200 },
    { id: 'pb_4', event: 'Nora & Fahad Palace Wedding', category: 'Entertainment', item: 'Band + DJ + drone show', estimated: 22000, actual: 21000 },
    { id: 'pb_5', event: 'Cedar & Co. Annual Gala', category: 'Venue', item: 'DIFC hall hire', estimated: 30000, actual: 30000 },
    { id: 'pb_6', event: 'Cedar & Co. Annual Gala', category: 'AV', item: 'Stage, lighting, sound', estimated: 28000, actual: 19500 },
  ],

  /* ---------- Videography ---------- */
  'video-projects': [
    { id: 'vp_1', name: 'Nora & Fahad Wedding Film', client: 'Nora Al-Farsi', stage: 'review', shootDate: '2026-12-28', budget: 12000, lead: 'Omar Farouk' },
    { id: 'vp_2', name: 'Lumina Product Launch Film', client: 'Lumina Retail Group', stage: 'pre-prod', shootDate: '2027-01-15', budget: 78000, lead: 'Omar Farouk' },
    { id: 'vp_3', name: 'Al Noor Ramadan Film', client: 'Noor Events Agency', stage: 'shooting', shootDate: '2027-01-09', budget: 35000, lead: 'Maya Chen' },
    { id: 'vp_4', name: 'Artisan NYE Aftermovie', client: 'The Artisan Hotel', stage: 'delivered', shootDate: '2026-12-31', budget: 9000, lead: 'Maya Chen' },
    { id: 'vp_5', name: 'Cedar Gala Highlights', client: 'Cedar & Co. Law', stage: 'editing', shootDate: '2027-02-14', budget: 15000, lead: 'Lina Nasser' },
  ],
  'video-shoots': [
    { id: 'vs_1', project: 'Nora & Fahad Wedding Film', date: '2026-12-28', location: 'Jumeirah Beach Hotel', crew: 4, status: 'scheduled' },
    { id: 'vs_2', project: 'Lumina Product Launch Film', date: '2027-01-15', location: 'Dubai Media City', crew: 6, status: 'confirmed' },
    { id: 'vs_3', project: 'Al Noor Ramadan Film', date: '2027-01-09', location: 'City Walk', crew: 5, status: 'confirmed' },
    { id: 'vs_4', project: 'Artisan NYE Aftermovie', date: '2026-12-31', location: 'Artisan Grand', crew: 3, status: 'completed' },
    { id: 'vs_5', project: 'Cedar Gala Highlights', date: '2027-02-14', location: 'DIFC Gate', crew: 4, status: 'tentative' },
  ],
  'video-deliveries': [
    { id: 'vd_1', project: 'Artisan NYE Aftermovie', client: 'The Artisan Hotel', dueDate: '2027-01-05', format: '4K + 1080p', status: 'delivered' },
    { id: 'vd_2', project: 'Nora & Fahad Wedding Film', client: 'Nora Al-Farsi', dueDate: '2027-01-11', format: '4K + highlight', status: 'in-progress' },
    { id: 'vd_3', project: 'Cedar Gala Highlights', client: 'Cedar & Co. Law', dueDate: '2027-02-25', format: '1080p', status: 'pending' },
  ],

  /* ---------- Event Production ---------- */
  'prod-projects': [
    { id: 'pp_1', name: 'Al Noor Ramadan Iftar', client: 'Noor Events Agency', stage: 'build', date: '2027-01-09', value: 64000, lead: 'Lina Nasser' },
    { id: 'pp_2', name: 'Lumina Launch — Stage & AV', client: 'Lumina Retail Group', stage: 'prep', date: '2027-01-15', value: 55000, lead: 'Karim Haddad' },
    { id: 'pp_3', name: 'Cedar Gala Production', client: 'Cedar & Co. Law', stage: 'intake', date: '2027-02-14', value: 75000, lead: 'Lina Nasser' },
    { id: 'pp_4', name: 'Artisan NYE Production', client: 'The Artisan Hotel', stage: 'complete', date: '2026-12-31', value: 95000, lead: 'Karim Haddad' },
  ],
  'prod-inventory': [
    { id: 'pi_1', item: 'Moving head light 230W', sku: 'LT-230', zone: 'A1 · Rigging', qty: 24, status: 'available' },
    { id: 'pi_2', item: 'Line array speaker', sku: 'AU-LA12', zone: 'B2 · Audio', qty: 16, status: 'deployed' },
    { id: 'pi_3', item: 'LED video wall panel', sku: 'DV-P2.6', zone: 'C1 · Video', qty: 48, status: 'maintenance' },
    { id: 'pi_4', item: 'Stage deck 2×2m', sku: 'ST-D22', zone: 'D1 · Staging', qty: 40, status: 'available' },
    { id: 'pi_5', item: 'Fog machine', sku: 'FX-FG2', zone: 'B4 · Effects', qty: 6, status: 'available' },
    { id: 'pi_6', item: 'Truss tower 6m', sku: 'TR-T6', zone: 'A3 · Rigging', qty: 12, status: 'deployed' },
  ],
  'prod-logistics': [
    { id: 'pl_1', order: 'Al Noor Iftar — Load-out', route: 'Warehouse → City Walk', vehicle: 'Truck 02', status: 'scheduled', date: '2027-01-08' },
    { id: 'pl_2', order: 'Lumina Launch — Staging', route: 'Warehouse → Media City', vehicle: 'Truck 01', status: 'confirmed', date: '2027-01-14' },
    { id: 'pl_3', order: 'Cedar Gala — Rigging', route: 'Warehouse → DIFC', vehicle: 'Truck 03', status: 'draft', date: '2027-02-13' },
    { id: 'pl_4', order: 'Artisan NYE — Return', route: 'Artisan → Warehouse', vehicle: 'Truck 02', status: 'completed', date: '2027-01-02' },
  ],

  /* ---------- Wedding Studio ---------- */
  'studio-shoots': [
    { id: 'ss_1', client: 'Sara & Omar Haddad', type: 'Pre-wedding', date: '2027-01-12', stage: 'editing', photographer: 'Maya Chen', photos: 340 },
    { id: 'ss_2', client: 'Nora Al-Farsi', type: 'Engagement', date: '2026-12-22', stage: 'selection', photographer: 'Maya Chen', photos: 512 },
    { id: 'ss_3', client: 'Yusuf Ali', type: 'Anniversary', date: '2027-01-22', stage: 'scheduled', photographer: 'Lina Nasser', photos: 0 },
    { id: 'ss_4', client: 'Cedar & Co. Law', type: 'Corporate headshots', date: '2027-01-05', stage: 'upload', photographer: 'Omar Farouk', photos: 180 },
    { id: 'ss_5', client: 'The Artisan Hotel', type: 'Property', date: '2026-12-20', stage: 'delivered', photographer: 'Maya Chen', photos: 240 },
  ],
  'studio-packages': [
    { id: 'sp_1', name: 'Essential', coverage: '4 hours', photos: '300+', delivery: 'Online gallery', price: 6000, active: true },
    { id: 'sp_2', name: 'Signature', coverage: '8 hours', photos: '600+', delivery: 'Gallery + album', price: 12000, active: true },
    { id: 'sp_3', name: 'Heirloom', coverage: 'Full day', photos: 'Unlimited', delivery: 'Gallery + 2 albums', price: 24000, active: true },
    { id: 'sp_4', name: 'Add-on: Second photographer', coverage: 'Per shoot', photos: '—', delivery: '—', price: 3500, active: true },
    { id: 'sp_5', name: 'Add-on: Same-day edit', coverage: 'Per shoot', photos: '—', delivery: '—', price: 4500, active: false },
  ],
  'studio-galleries': [
    { id: 'sg_1', client: 'The Artisan Hotel', shoot: 'Property', photos: 240, status: 'live', deliveredAt: '2026-12-19' },
    { id: 'sg_2', client: 'Nora Al-Farsi', shoot: 'Engagement', photos: 512, status: 'selection', deliveredAt: '' },
    { id: 'sg_3', client: 'Sara & Omar Haddad', shoot: 'Pre-wedding', photos: 340, status: 'processing', deliveredAt: '' },
    { id: 'sg_4', client: 'Cedar & Co. Law', shoot: 'Corporate headshots', photos: 180, status: 'upload', deliveredAt: '' },
  ],

  /* ---------- Rental ---------- */
  'rental-products': [
    { id: 'rp_1', name: 'Chivari gold chair', sku: 'CH-G60', category: 'Furniture', dailyRate: 45, stock: 120, status: 'available' },
    { id: 'rp_2', name: 'Banana leaf plant', sku: 'PL-BL', category: 'Décor', dailyRate: 120, stock: 40, status: 'available' },
    { id: 'rp_3', name: 'LED dance floor 8×8', sku: 'LF-88', category: 'AV', dailyRate: 1800, stock: 6, status: 'deployed' },
    { id: 'rp_4', name: 'Skeleton arch', sku: 'AR-SK', category: 'Décor', dailyRate: 950, stock: 8, status: 'available' },
    { id: 'rp_5', name: 'Chiavari charger plate', sku: 'CP-GD', category: 'Tableware', dailyRate: 15, stock: 400, status: 'available' },
    { id: 'rp_6', name: 'Uplight warm white', sku: 'UL-WW', category: 'Lighting', dailyRate: 35, stock: 60, status: 'maintenance' },
  ],
  'rental-reservations': [
    { id: 'rr_1', client: 'Yusuf Ali', items: 'Desert tent package', dates: '2027-01-20 → 2027-01-23', value: 28000, stage: 'approved' },
    { id: 'rr_2', client: 'Fatima Zayed', items: 'Furniture + décor', dates: '2027-01-18', value: 15000, stage: 'requested' },
    { id: 'rr_3', client: 'Nora Al-Farsi', items: 'Chivari ×200 + arches', dates: '2026-12-28', value: 22000, stage: 'dispatched' },
    { id: 'rr_4', client: 'The Artisan Hotel', items: 'LED floor + uplights', dates: '2026-12-31', value: 18000, stage: 'returned', returnedAt: '2027-01-03' },
  ],
  'rental-dispatch': [
    { id: 'rd_1', reservation: 'Nora Al-Farsi — Wedding', items: '200 chairs, 8 arches, chargers', vehicle: 'Van 01', status: 'out', dispatchedAt: '2026-12-27' },
    { id: 'rd_2', reservation: 'Yusuf Ali — Desert', items: 'Tent, furniture, linens', vehicle: 'Truck 04', status: 'scheduled', dispatchedAt: '2027-01-19' },
    { id: 'rd_3', reservation: 'Fatima Zayed — Birthday', items: 'Furniture + décor', vehicle: 'Van 02', status: 'pending', dispatchedAt: '2027-01-17' },
  ],

  /* ---------- Venue ---------- */
  'venue-spaces': [
    { id: 'vs_1', name: 'Grand Ballroom', type: 'Indoor', capacity: 500, rate: 85000, status: 'available' },
    { id: 'vs_2', name: 'Garden Pavilion', type: 'Outdoor', capacity: 300, rate: 45000, status: 'available' },
    { id: 'vs_3', name: 'Rooftop Terrace', type: 'Outdoor', capacity: 150, rate: 28000, status: 'available' },
    { id: 'vs_4', name: 'Conference Hall A', type: 'Indoor', capacity: 200, rate: 32000, status: 'maintenance' },
    { id: 'vs_5', name: 'Pool Deck', type: 'Outdoor', capacity: 120, rate: 22000, status: 'available' },
  ],
  'venue-reservations': [
    { id: 'vr_1', client: 'The Artisan Hotel', space: 'Grand Ballroom', event: 'NYE Gala', date: '2026-12-31', guests: 400, stage: 'confirmed', value: 95000 },
    { id: 'vr_2', client: 'Lumina Retail Group', space: 'Conference Hall A', event: 'Product Launch', date: '2027-01-15', guests: 250, stage: 'proposal', value: 32000 },
    { id: 'vr_3', client: 'Noor Events Agency', space: 'Garden Pavilion', event: 'Ramadan Iftar', date: '2027-01-09', guests: 300, stage: 'site-visit', value: 45000 },
    { id: 'vr_4', client: 'Cedar & Co. Law', space: 'Grand Ballroom', event: 'Annual Gala', date: '2027-02-14', guests: 350, stage: 'inquiry', value: 85000 },
  ],
  'venue-visits': [
    { id: 'vv_1', client: 'Noor Events Agency', space: 'Garden Pavilion', date: '2026-12-28', outcome: 'positive', notes: 'Loved the lighting; wants package quote.' },
    { id: 'vv_2', client: 'Lumina Retail Group', space: 'Conference Hall A', date: '2026-12-22', outcome: 'pending', notes: 'Awaiting AV spec sheet.' },
    { id: 'vv_3', client: 'Cedar & Co. Law', space: 'Grand Ballroom', date: '2027-01-10', outcome: 'scheduled', notes: '' },
  ],
};

/**
 * Generic signal-backed store for all workspace entities.
 * Each entity is a flat row collection; CRUD is uniform.
 */
@Injectable({ providedIn: 'root' })
export class WorkspaceDataService {
  private readonly store = signal<Record<string, Row[]>>({ ...structuredClone(SEED), ...structuredClone(OPS_SEED), ...structuredClone(PORTAL_SEED) });

  rows(entity: string): Row[] {
    return this.store()[entity] ?? [];
  }

  async add(entity: string, row: Row): Promise<Row> {
    await delay();
    const created = { ...row, id: uid(entity.split('-')[0] ?? 'row') };
    this.store.update((s) => ({ ...s, [entity]: [created, ...(s[entity] ?? [])] }));
    return created;
  }

  async update(entity: string, id: string, patch: Row): Promise<void> {
    await delay(200);
    this.store.update((s) => ({
      ...s,
      [entity]: (s[entity] ?? []).map((r) => (r['id'] === id ? { ...r, ...patch } : r)),
    }));
  }

  async remove(entity: string, id: string): Promise<void> {
    await delay(200);
    this.store.update((s) => ({ ...s, [entity]: (s[entity] ?? []).filter((r) => r['id'] !== id) }));
  }

  /** Move a row to a new stage (for boards). */
  async move(entity: string, id: string, stage: string): Promise<void> {
    await this.update(entity, id, { stage });
  }
}
