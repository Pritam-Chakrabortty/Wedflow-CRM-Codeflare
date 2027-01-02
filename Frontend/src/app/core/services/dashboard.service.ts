import { Injectable } from '@angular/core';
import type { BusinessCategory } from '../navigation/nav.config';
import { BUSINESS_CATEGORIES } from '../navigation/nav.config';

export type DashboardRange = '7d' | '30d' | '90d';

export interface KpiCard {
  id: string;
  label: string;
  value: string;
  delta: number; // % change vs previous period
  deltaLabel: string;
  icon: string; // lucide icon name
}

export interface ChartSeries {
  labels: string[];
  datasets: { label: string; data: number[] }[];
}

export interface StatusSlice {
  label: string;
  value: number;
  color: string;
}

export interface ActivityItem {
  id: string;
  actor: string;
  action: string;
  target: string;
  time: string;
  icon: string;
}

export interface UpcomingEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  category: BusinessCategory;
  status: 'confirmed' | 'pending' | 'completed';
}

export interface TeamMember {
  name: string;
  role: string;
  workload: number; // %
  status: 'available' | 'busy' | 'off';
}

export interface AiInsight {
  id: string;
  title: string;
  body: string;
  impact: 'high' | 'medium' | 'low';
  cta: string;
}

export interface DashboardData {
  kpis: KpiCard[];
  revenue: ChartSeries;
  bookingStatus: StatusSlice[];
  monthlyBookings: ChartSeries;
  categoryPerformance: { label: string; value: number; color: string }[];
  teamWorkload: TeamMember[];
  upcomingEvents: UpcomingEvent[];
  recentActivities: ActivityItem[];
  aiInsights: AiInsight[];
  generatedAt: Date;
}

const RANGE_DAYS: Record<DashboardRange, number> = { '7d': 7, '30d': 30, '90d': 90 };

/** Deterministic pseudo-random so mock data is stable per range. */
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function monthLabels(count: number): string[] {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (count - 1 - i), 1);
    return months[d.getMonth()];
  });
}

function weekLabels(count: number): string[] {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const now = new Date();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (count - 1 - i));
    return days[d.getDay()] + ' ' + d.getDate();
  });
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  async getDashboard(range: DashboardRange, categories: BusinessCategory[]): Promise<DashboardData> {
    await new Promise((r) => setTimeout(r, 650));
    const rand = seeded(range === '7d' ? 7 : range === '30d' ? 30 : 90);
    const days = RANGE_DAYS[range];
    const scale = days / 30;

    /* ---------- Revenue chart ---------- */
    const revenueLabels = range === '7d' ? weekLabels(7) : monthLabels(range === '30d' ? 6 : 12);
    const points = range === '7d' ? 7 : range === '30d' ? 6 : 12;
    const revenueData = Array.from({ length: points }, () =>
      Math.round((28000 + rand() * 42000) * scale * (0.6 + rand() * 0.8)),
    );

    /* ---------- KPIs ---------- */
    const kpis: KpiCard[] = [
      {
        id: 'revenue',
        label: 'Total Revenue',
        value: 'AED ' + Math.round((186400 + rand() * 40000) * scale).toLocaleString(),
        delta: 12.4,
        deltaLabel: 'vs last period',
        icon: 'wallet',
      },
      {
        id: 'bookings',
        label: 'Total Bookings',
        value: String(Math.round((64 + rand() * 20) * scale)),
        delta: 8.1,
        deltaLabel: 'vs last period',
        icon: 'calendar-check',
      },
      {
        id: 'projects',
        label: 'Active Projects',
        value: String(Math.round(9 + rand() * 8)),
        delta: 3.2,
        deltaLabel: 'new this week',
        icon: 'folder-kanban',
      },
      {
        id: 'pending',
        label: 'Pending Payments',
        value: 'AED ' + Math.round((42300 + rand() * 15000) * scale).toLocaleString(),
        delta: -4.6,
        deltaLabel: 'improving',
        icon: 'credit-card',
      },
      {
        id: 'enquiries',
        label: 'New Enquiries',
        value: String(Math.round((27 + rand() * 15) * scale)),
        delta: 21.0,
        deltaLabel: 'vs last period',
        icon: 'user-round-search',
      },
      {
        id: 'events',
        label: 'Upcoming Events',
        value: String(Math.round(6 + rand() * 6)),
        delta: 0,
        deltaLabel: 'next 30 days',
        icon: 'calendar-days',
      },
    ];

    /* ---------- Booking status ---------- */
    const confirmed = Math.round(38 + rand() * 12);
    const pending = Math.round(14 + rand() * 8);
    const completed = Math.round(20 + rand() * 10);
    const cancelled = Math.round(4 + rand() * 4);
    const bookingStatus: StatusSlice[] = [
      { label: 'Confirmed', value: confirmed, color: '#7d8f69' },
      { label: 'Pending', value: pending, color: '#c9a86a' },
      { label: 'Completed', value: completed, color: '#5b7d9e' },
      { label: 'Cancelled', value: cancelled, color: '#b4554a' },
    ];

    /* ---------- Monthly bookings ---------- */
    const bookingLabels = monthLabels(6);
    const monthlyBookings: ChartSeries = {
      labels: bookingLabels,
      datasets: [
        {
          label: 'Bookings',
          data: bookingLabels.map(() => Math.round(8 + rand() * 22)),
        },
      ],
    };

    /* ---------- Category performance ---------- */
    const palette: Record<BusinessCategory, string> = {
      'luxury-planner': '#8a6d3b',
      videography: '#5b7d9e',
      production: '#b4554a',
      'wedding-studio': '#7d8f69',
      rental: '#c08a3e',
      venue: '#6b5d8f',
    };
    const activeCats = categories.length ? categories : BUSINESS_CATEGORIES.map((c) => c.id);
    const categoryPerformance = activeCats.map((id) => {
      const meta = BUSINESS_CATEGORIES.find((c) => c.id === id);
      return {
        label: meta?.shortLabel ?? id,
        value: Math.round((24000 + rand() * 68000) * scale),
        color: palette[id] ?? '#7d8f69',
      };
    });

    /* ---------- Team workload ---------- */
    const names = ['Ava Rose', 'Karim Haddad', 'Lina Nasser', 'Omar Farouk', 'Sara Mansour', 'Yusuf Ali', 'Maya Chen', 'Diego Ramos'];
    const roles = ['Lead Planner', 'Lead Shooter', 'Coordinator', 'Editor', 'Studio Mgr', 'Finance', 'Production', 'Venue Mgr'];
    const teamWorkload: TeamMember[] = names.slice(0, 6 + Math.floor(rand() * 3)).map((name, i) => ({
      name,
      role: roles[i % roles.length],
      workload: Math.round(35 + rand() * 60),
      status: rand() > 0.75 ? 'off' : rand() > 0.4 ? 'busy' : 'available',
    }));

    /* ---------- Upcoming events ---------- */
    const upcomingEvents: UpcomingEvent[] = [
      { id: 'ev1', title: 'Nora & Fahad — Palace Wedding', date: 'Dec 28', time: '16:00', location: 'Jumeirah Beach', category: 'luxury-planner', status: 'confirmed' },
      { id: 'ev2', title: 'Lumina Product Launch Film', date: 'Jan 04', time: '09:30', location: 'Dubai Media City', category: 'videography', status: 'confirmed' },
      { id: 'ev3', title: 'Al Noor Ramadan Iftar', date: 'Jan 09', time: '18:30', location: 'City Walk', category: 'production', status: 'pending' },
      { id: 'ev4', title: 'Sara & Omar Pre-Wedding Shoot', date: 'Jan 12', time: '07:00', location: 'Al Fahidi', category: 'wedding-studio', status: 'confirmed' },
      { id: 'ev5', title: 'Corporate Gala — Stage & Lighting', date: 'Jan 17', time: '19:00', location: 'Grand Hyatt', category: 'production', status: 'pending' },
      { id: 'ev6', title: 'Desert Tent Package — 3 Days', date: 'Jan 22', time: 'All day', location: 'Arabian Ranches', category: 'rental', status: 'confirmed' },
    ];

    /* ---------- Recent activity ---------- */
    const recentActivities: ActivityItem[] = [
      { id: 'a1', actor: 'Ava Rose', action: 'approved quotation', target: 'QT-2041 · Palace Wedding', time: '12 min ago', icon: 'pen-line' },
      { id: 'a2', actor: 'Karim Haddad', action: 'uploaded 48 photos to', target: 'Client Gallery · Sara & Omar', time: '1 hr ago', icon: 'images' },
      { id: 'a3', actor: 'System', action: 'payment received — AED 12,500 from', target: 'Lumen Retail Group', time: '2 hrs ago', icon: 'credit-card' },
      { id: 'a4', actor: 'Lina Nasser', action: 'created task', target: 'Final album proof · QT-1987', time: '3 hrs ago', icon: 'list-checks' },
      { id: 'a5', actor: 'Omar Farouk', action: 'confirmed booking for', target: 'Desert Tent Package', time: '5 hrs ago', icon: 'calendar-check' },
      { id: 'a6', actor: 'Maya Chen', action: 'sent contract to', target: 'Lumina Productions', time: 'Yesterday', icon: 'file-text' },
    ];

    /* ---------- AI insights ---------- */
    const aiInsights: AiInsight[] = [
      {
        id: 'ai1',
        title: 'Peak season pricing opportunity',
        body: 'Bookings for December–February are 34% higher than last year, but only 62% of your premium packages are priced accordingly. Raising rates on 3 packages could add ~AED 18k.',
        impact: 'high',
        cta: 'Review pricing',
      },
      {
        id: 'ai2',
        title: 'Follow-up recommended',
        body: '4 enquiries from the past 7 days have had no response for over 48 hours. Leads contacted within 1 hour convert 7× more often.',
        impact: 'high',
        cta: 'View enquiries',
      },
      {
        id: 'ai3',
        title: 'Rental utilisation gap',
        body: 'Lighting packages sit idle 41% of weekends. A targeted weekend promo to past clients could fill an estimated 9 bookings this month.',
        impact: 'medium',
        cta: 'Create campaign',
      },
      {
        id: 'ai4',
        title: 'Team capacity warning',
        body: 'Three shoots are scheduled on Jan 12 with only 2 available editors. Consider outsourcing or shifting the corporate film edit by one day.',
        impact: 'medium',
        cta: 'Open calendar',
      },
    ];

    return {
      kpis,
      revenue: { labels: revenueLabels, datasets: [{ label: 'Revenue (AED)', data: revenueData }] },
      bookingStatus,
      monthlyBookings,
      categoryPerformance,
      teamWorkload,
      upcomingEvents,
      recentActivities,
      aiInsights,
      generatedAt: new Date(),
    };
  }
}
