import { Component, computed, signal } from '@angular/core';

type RangeKey = '7d' | '30d' | 'all';
type TimelineCategory =
  | 'bookings'
  | 'payments'
  | 'projects'
  | 'communication'
  | 'milestones'
  | 'leads';

interface CategoryMeta {
  key: TimelineCategory;
  label: string;
  color: string;
}

interface TimelineEntry {
  id: string;
  date: string;
  dayLabel: string;
  time: string;
  title: string;
  description: string;
  actor: string;
  category: TimelineCategory;
}

interface KeyDateItem {
  client: string;
  subtitle: string;
  status: 'confirmed' | 'completed';
}

const REFERENCE_DATE = new Date('2026-12-20T23:59:59');

@Component({
  selector: 'app-event-timeline',
  standalone: true,
  templateUrl: './event-timeline.html',
  styleUrl: './event-timeline.scss',
})
export class EventTimeline {
  readonly ranges: { key: RangeKey; label: string }[] = [
    { key: '7d', label: '7 days' },
    { key: '30d', label: '30 days' },
    { key: 'all', label: 'All' },
  ];

  readonly categories: CategoryMeta[] = [
    { key: 'bookings', label: 'Bookings', color: '#4a729e' },
    { key: 'payments', label: 'Payments', color: '#527a57' },
    { key: 'projects', label: 'Projects', color: '#6b7f5a' },
    { key: 'communication', label: 'Communication', color: '#c59b49' },
    { key: 'milestones', label: 'Milestones', color: '#b07b2e' },
    { key: 'leads', label: 'Leads', color: '#b44d43' },
  ];

  readonly entries: TimelineEntry[] = [
    {
      id: 'tl-1',
      date: '2026-12-20',
      dayLabel: 'Sunday 20 December',
      time: '9:00 AM',
      title: 'Final timeline locked',
      description: 'Palace Wedding — all vendors confirmed.',
      actor: 'Ava Rose',
      category: 'milestones',
    },
    {
      id: 'tl-2',
      date: '2026-12-19',
      dayLabel: 'Saturday 19 December',
      time: '3:30 PM',
      title: 'Contract sent to Lumina Retail',
      description: 'CTR-1105 · AED 78,000.',
      actor: 'Ava Rose',
      category: 'communication',
    },
    {
      id: 'tl-3',
      date: '2026-12-19',
      dayLabel: 'Saturday 19 December',
      time: '10:00 AM',
      title: 'New lead: Cedar & Co. Law',
      description: 'Annual Gala · AED 75,000 budget.',
      actor: 'System',
      category: 'leads',
    },
    {
      id: 'tl-4',
      date: '2026-12-16',
      dayLabel: 'Wednesday 16 December',
      time: '4:45 PM',
      title: 'Booking BK-1058 confirmed',
      description: 'Sara & Omar pre-wedding shoot · Jan 12.',
      actor: 'Ava Rose',
      category: 'bookings',
    },
    {
      id: 'tl-5',
      date: '2026-12-15',
      dayLabel: 'Tuesday 15 December',
      time: '9:30 AM',
      title: 'Quotation QT-2041 sent',
      description: 'Nora Al-Farsi · AED 129,500 incl. 5% discount.',
      actor: 'Ava Rose',
      category: 'communication',
    },
    {
      id: 'tl-6',
      date: '2026-12-14',
      dayLabel: 'Monday 14 December',
      time: '2:15 PM',
      title: 'Deposit received · Palace Wedding',
      description: 'AED 45,000 bank transfer cleared.',
      actor: 'Finance',
      category: 'payments',
    },
    {
      id: 'tl-7',
      date: '2026-12-10',
      dayLabel: 'Thursday 10 December',
      time: '11:00 AM',
      title: 'Project kickoff · Ramadan Iftar Production',
      description: 'Noor Events Agency · Crew & gear allocated.',
      actor: 'Liam Chen',
      category: 'projects',
    },
    {
      id: 'tl-8',
      date: '2026-11-24',
      dayLabel: 'Tuesday 24 November',
      time: '4:00 PM',
      title: 'Venue walkthrough completed',
      description: 'The Artisan Hotel — New Year Gala lighting check.',
      actor: 'Ava Rose',
      category: 'milestones',
    },
    {
      id: 'tl-9',
      date: '2026-11-09',
      dayLabel: 'Monday 9 November',
      time: '1:20 PM',
      title: 'Final payment settled · Venue Buyout',
      description: 'The Artisan Hotel · AED 92,000 paid in full.',
      actor: 'Finance',
      category: 'payments',
    },
  ];

  readonly upcomingDates: KeyDateItem[] = [
    {
      client: 'Nora Al-Farsi',
      subtitle: 'Full Wedding Package · Dec 28, 2026',
      status: 'confirmed',
    },
    {
      client: 'The Artisan Hotel',
      subtitle: 'Venue Buyout — New Year Gala · Dec 31, 2026',
      status: 'completed',
    },
    {
      client: 'Noor Events Agency',
      subtitle: 'Ramadan Iftar Production · Jan 9, 2027',
      status: 'confirmed',
    },
    {
      client: 'Sara & Omar Haddad',
      subtitle: 'Pre-Wedding Shoot · Jan 12, 2027',
      status: 'confirmed',
    },
    {
      client: 'Lumina Retail Group',
      subtitle: 'Product Launch Film · Jan 15, 2027',
      status: 'confirmed',
    },
  ];

  range = signal<RangeKey>('30d');
  activeCategories = signal<Set<TimelineCategory>>(
    new Set(['bookings', 'payments', 'projects', 'communication', 'milestones', 'leads']),
  );

  groupedDays = computed(() => {
    const active = this.activeCategories();
    const r = this.range();
    const maxAgeDays = r === '7d' ? 7 : r === '30d' ? 30 : Number.POSITIVE_INFINITY;

    const filtered = this.entries.filter((entry) => {
      if (!active.has(entry.category)) return false;
      if (maxAgeDays === Number.POSITIVE_INFINITY) return true;
      const diffMs = REFERENCE_DATE.getTime() - new Date(entry.date + 'T00:00:00').getTime();
      const diffDays = diffMs / (1000 * 60 * 60 * 24);
      return diffDays >= 0 && diffDays <= maxAgeDays;
    });

    const groups = new Map<string, { date: string; dayLabel: string; items: TimelineEntry[] }>();
    for (const item of filtered) {
      let group = groups.get(item.date);
      if (!group) {
        group = { date: item.date, dayLabel: item.dayLabel, items: [] };
        groups.set(item.date, group);
      }
      group.items.push(item);
    }
    return Array.from(groups.values());
  });

  isCategoryActive(cat: TimelineCategory): boolean {
    return this.activeCategories().has(cat);
  }

  toggleCategory(cat: TimelineCategory): void {
    this.activeCategories.update((current) => {
      const next = new Set(current);
      if (next.has(cat)) {
        if (next.size > 1) {
          next.delete(cat);
        }
      } else {
        next.add(cat);
      }
      return next;
    });
  }
}
