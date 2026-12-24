import { Component, computed, signal } from '@angular/core';

export interface Service {
  id: number;
  name: string;
  category: string;
  price: number;
  description: string;
  popular: boolean;
  active: boolean;
}

@Component({
  selector: 'app-services-packages',
  standalone: true,
  templateUrl: './services-packages.html',
  styleUrl: './services-packages.scss',
})
export class ServicesPackages {
  // Sample data: API ready hole eta replace korbe
  services = signal<Service[]>([
    { id: 1, name: 'Full Wedding Package', category: 'Luxury Planner', price: 250000, description: 'Ceremony, reception, décor, coordination and planning.', popular: true, active: true },
    { id: 2, name: 'Day-of Coordination', category: 'Luxury Planner', price: 45000, description: 'On-site coordination for the wedding day.', popular: false, active: true },
    { id: 3, name: 'Candid Photography', category: 'Photography', price: 60000, description: 'Two photographers for one full day.', popular: false, active: true },
    { id: 4, name: 'Cinematic Film', category: 'Videography', price: 80000, description: 'Highlight film and full ceremony edit.', popular: false, active: true },
  ]);

  search = signal('');
  category = signal('');
  draft = signal<Service | null>(null);
  error = signal('');

  categories = computed(() => [...new Set(this.services().map((s) => s.category))]);
  activeCount = computed(() => this.services().filter((s) => s.active).length);

  filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    const cat = this.category();
    return this.services().filter(
      (s) => (!cat || s.category === cat) && `${s.name} ${s.description}`.toLowerCase().includes(q),
    );
  });

  formatPrice(value: number): string {
    return '₹' + value.toLocaleString('en-IN');
  }

  openForm(service?: Service): void {
    this.error.set('');
    this.draft.set(
      service
        ? { ...service }
        : { id: 0, name: '', category: '', price: 0, description: '', popular: false, active: true },
    );
  }

  save(name: string, category: string, price: string, description: string, active: boolean): void {
    const current = this.draft();
    if (!current) return;
    if (!name.trim() || !category.trim() || !(Number(price) > 0)) {
      this.error.set('Name, category and a price above 0 are required.');
      return;
    }
    const saved: Service = {
      ...current,
      id: current.id || Date.now(),
      name: name.trim(),
      category: category.trim(),
      price: Number(price),
      description: description.trim(),
      active,
    };
    this.services.update((list) =>
      current.id ? list.map((s) => (s.id === saved.id ? saved : s)) : [...list, saved],
    );
    this.draft.set(null);
  }

  remove(service: Service): void {
    if (!confirm(`Delete "${service.name}"?`)) return;
    this.services.update((list) => list.filter((s) => s.id !== service.id));
    if (!this.categories().includes(this.category())) this.category.set('');
  }
}