import { Component, HostListener, computed, signal } from '@angular/core';

export type ServiceUnit = 'flat' | 'per-hour' | 'per-guest';

export interface Service {
  id: number;
  name: string;
  category: string;
  price: number;
  unit: ServiceUnit;
  description: string;
  popular: boolean;
  active: boolean;
}

export const SERVICE_CATEGORIES = [
  'Luxury Planner',
  'Videography',
  'Event Production',
  'Wedding Studio',
  'Rental Business',
  'Venue',
] as const;

@Component({
  selector: 'app-services-packages',
  standalone: true,
  templateUrl: './services-packages.html',
  styleUrl: './services-packages.scss',
})
export class ServicesPackages {
  readonly availableCategories = SERVICE_CATEGORIES;
  readonly units: readonly ServiceUnit[] = ['flat', 'per-hour', 'per-guest'];

  // Sample data across all 6 business categories (replaceable with backend API)
  services = signal<Service[]>([
    { id: 1, name: 'Full Wedding Package', category: 'Luxury Planner', price: 250000, unit: 'flat', description: 'Ceremony, reception, décor, coordination and planning.', popular: true, active: true },
    { id: 2, name: 'Day-of Coordination', category: 'Luxury Planner', price: 45000, unit: 'flat', description: 'On-site coordination for the wedding day.', popular: false, active: true },
    { id: 3, name: 'Candid Photography', category: 'Wedding Studio', price: 60000, unit: 'flat', description: 'Two lead photographers for full-day ceremony & portrait coverage.', popular: true, active: true },
    { id: 4, name: 'Heirloom Album Design', category: 'Wedding Studio', price: 28000, unit: 'flat', description: 'Hand-crafted 40-spread layflat wedding album with archival prints.', popular: false, active: true },
    { id: 5, name: 'Cinematic Wedding Film', category: 'Videography', price: 85000, unit: 'flat', description: '4K highlight film, drone aerials, and full ceremony edit.', popular: true, active: true },
    { id: 6, name: 'Same-Day Edit Reel', category: 'Videography', price: 32000, unit: 'flat', description: 'Live reception premiere cut edited on-site.', popular: false, active: true },
    { id: 7, name: 'Stage & Concert Lighting', category: 'Event Production', price: 95000, unit: 'flat', description: 'Intelligent moving heads, trussing, and DMX programming.', popular: false, active: true },
    { id: 8, name: 'Line Array Sound Rig', category: 'Event Production', price: 55000, unit: 'flat', description: 'Full-range PA system, wireless mics, and FOH engineer.', popular: false, active: true },
    { id: 9, name: 'Cinema Camera Bundle', category: 'Rental Business', price: 12000, unit: 'per-hour', description: 'Cinema body, 24-70mm & 70-200mm lenses, gimbal, and batteries.', popular: true, active: true },
    { id: 10, name: 'Chiavari & Lounge Set', category: 'Rental Business', price: 1200, unit: 'per-guest', description: 'Luxury seating, linen drapery, and cocktail tables.', popular: false, active: true },
    { id: 11, name: 'Grand Lawn & Ballroom', category: 'Venue', price: 320000, unit: 'flat', description: 'Full-day exclusive access for up to 600 guests with bridal suite.', popular: true, active: true },
    { id: 12, name: 'Heritage Courtyard', category: 'Venue', price: 140000, unit: 'flat', description: 'Intimate open-air courtyard ideal for Mehendi & Sangeet.', popular: false, active: true },
  ]);

  search = signal('');
  category = signal('');
  draft = signal<Service | null>(null);
  pendingDelete = signal<Service | null>(null);
  lastDeleted = signal<{ service: Service; index: number } | null>(null);
  error = signal('');
  private undoTimer?: ReturnType<typeof setTimeout>;

  categories = computed(() => {
    const present = new Set(this.services().map((s) => s.category));
    return this.availableCategories.filter((c) => present.has(c));
  });

  activeCount = computed(() => this.services().filter((s) => s.active).length);

  filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    const cat = this.category();
    return this.services().filter(
      (s) =>
        (!cat || s.category === cat) &&
        `${s.name} ${s.category} ${s.description}`.toLowerCase().includes(q),
    );
  });

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.draft.set(null);
    this.pendingDelete.set(null);
  }

  formatPrice(value: number): string {
    return '₹' + value.toLocaleString('en-IN');
  }

  openForm(service?: Service): void {
    this.error.set('');
    this.draft.set(
      service
        ? { ...service }
        : {
            id: 0,
            name: '',
            category: this.availableCategories[0],
            price: 0,
            unit: 'flat',
            description: '',
            popular: false,
            active: true,
          },
    );
  }

  save(
    name: string,
    category: string,
    price: string,
    unit: string,
    description: string,
    popular: boolean,
    active: boolean,
  ): void {
    const current = this.draft();
    if (!current) return;
    if (!name.trim() || !category.trim() || !(Number(price) > 0)) {
      this.error.set('Name, category and a price above 0 are required.');
      return;
    }
    const validUnit: ServiceUnit = this.units.includes(unit as ServiceUnit)
      ? (unit as ServiceUnit)
      : 'flat';

    const saved: Service = {
      ...current,
      id: current.id || Date.now(),
      name: name.trim(),
      category: category.trim(),
      price: Number(price),
      unit: validUnit,
      description: description.trim(),
      popular,
      active,
    };
    this.services.update((list) =>
      current.id ? list.map((s) => (s.id === saved.id ? saved : s)) : [saved, ...list],
    );
    this.draft.set(null);
  }

  askDelete(service: Service): void {
    this.pendingDelete.set(service);
  }

  confirmDelete(): void {
    const service = this.pendingDelete();
    if (!service) return;
    this.pendingDelete.set(null);

    const list = this.services();
    const index = list.findIndex((s) => s.id === service.id);
    if (index === -1) return;

    this.services.set(list.filter((s) => s.id !== service.id));
    if (this.category() && !this.categories().includes(this.category() as any)) {
      this.category.set('');
    }
    this.lastDeleted.set({ service, index });
    clearTimeout(this.undoTimer);
    this.undoTimer = setTimeout(() => this.lastDeleted.set(null), 5000);
  }

  undoDelete(): void {
    const entry = this.lastDeleted();
    if (!entry) return;
    clearTimeout(this.undoTimer);
    this.services.update((list) => {
      const next = [...list];
      next.splice(Math.min(entry.index, next.length), 0, entry.service);
      return next;
    });
    this.lastDeleted.set(null);
  }
}
