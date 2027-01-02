import { Injectable, computed, signal } from '@angular/core';
import { ALL_NAV_ITEMS, BUSINESS_MODULES } from '../navigation/nav.config';

export interface SearchResult {
  id: string;
  label: string;
  detail: string;
  route: string;
  group: 'Pages' | 'Customers' | 'Bookings' | 'Invoices' | 'Projects';
}

/** Mock searchable entities (would come from API later). */
const MOCK_ENTITIES: Omit<SearchResult, 'id'>[] = [
  { label: 'Amara & Co. Wedding', detail: 'Customer · Luxury wedding, Dec 2026', route: '/customers', group: 'Customers' },
  { label: 'Lumen Retail Group', detail: 'Customer · Corporate client', route: '/customers', group: 'Customers' },
  { label: 'Noor Events Agency', detail: 'Customer · Planner partner', route: '/customers', group: 'Customers' },
  { label: 'BK-1042 · Palace Wedding', detail: 'Booking · Confirmed · AED 84,000', route: '/bookings', group: 'Bookings' },
  { label: 'BK-1051 · Product Launch Film', detail: 'Booking · Pending approval', route: '/bookings', group: 'Bookings' },
  { label: 'INV-3391 · Lumen Retail', detail: 'Invoice · AED 12,500 · Paid', route: '/invoices', group: 'Invoices' },
  { label: 'INV-3402 · Noor Events', detail: 'Invoice · AED 7,800 · Due Jan 05', route: '/invoices', group: 'Invoices' },
  { label: 'PRJ-208 · Al Noor Iftar', detail: 'Project · Production · Jan 09', route: '/projects', group: 'Projects' },
  { label: 'PRJ-215 · Desert Tent Package', detail: 'Project · Rental · Jan 22', route: '/projects', group: 'Projects' },
];

/**
 * Global search over navigation pages and mock business entities.
 */
@Injectable({ providedIn: 'root' })
export class SearchService {
  private readonly index = computed<SearchResult[]>(() => {
    const pages: SearchResult[] = [
      ...ALL_NAV_ITEMS,
      ...Object.values(BUSINESS_MODULES).flat(),
    ].map((item) => ({
      id: 'page:' + item.id,
      label: item.label,
      detail: 'Page',
      route: item.route,
      group: 'Pages' as const,
    }));
    const entities: SearchResult[] = MOCK_ENTITIES.map((e, i) => ({
      id: 'entity:' + i,
      ...e,
    }));
    return [...pages, ...entities];
  });

  readonly query = signal('');

  readonly results = computed<SearchResult[]>(() => {
    const q = this.query().trim().toLowerCase();
    if (q.length < 2) return [];
    return this.index()
      .filter(
        (r) =>
          r.label.toLowerCase().includes(q) ||
          r.detail.toLowerCase().includes(q) ||
          r.group.toLowerCase().includes(q),
      )
      .slice(0, 8);
  });

  setQuery(value: string): void {
    this.query.set(value);
  }

  clear(): void {
    this.query.set('');
  }
}
