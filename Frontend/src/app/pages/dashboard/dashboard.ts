import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';
import { DashboardService } from '../../services/dashboard.service';
import { BusinessKey, WorkspaceConfigService } from '../../services/workspace-config.service';

export type DashboardRange = '7d' | '30d' | '90d';

interface KpiCard {
  id: string;
  label: string;
  value: string;
  delta: number;
  deltaLabel: string;
  icon: 'wallet' | 'calendar-check' | 'folder' | 'credit-card' | 'users' | 'calendar';
  link: string;
}

interface ChartPoint {
  label: string;
  value: number;
}

interface StatusSlice {
  label: string;
  value: number;
  color: string;
  dashArray: string;
  dashOffset: number;
}

interface CategoryPerf {
  label: string;
  value: number;
  color: string;
}

interface UpcomingEventItem {
  id: string;
  day: string;
  month: string;
  title: string;
  time: string;
  location: string;
  status: 'confirmed' | 'pending' | 'completed';
  link: string;
}

interface ActivityItem {
  id: string;
  actor: string;
  action: string;
  target: string;
  time: string;
}

interface TeamMemberItem {
  name: string;
  role: string;
  workload: number;
}

interface AiInsightItem {
  id: string;
  title: string;
  body: string;
  impact: 'high' | 'medium' | 'low';
  cta: string;
  link: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private readonly dashboardService = inject(DashboardService);
  private readonly auth = inject(Auth);
  readonly cfg = inject(WorkspaceConfigService);

  readonly hasAnyBusiness = this.cfg.hasAnyBusinessEnabled;
  readonly activeBusinessLabel = this.cfg.activeBusinessLabel;
  readonly showFinance = computed(() => this.cfg.isCommonEnabled('finance'));
  readonly showBookings = computed(() => this.cfg.isCommonEnabled('bookings'));
  readonly showProjects = computed(() => this.cfg.isCommonEnabled('projects'));
  readonly showCrm = computed(() => this.cfg.isCommonEnabled('crm'));
  readonly showCalendar = computed(() => this.cfg.isCommonEnabled('calendar'));
  readonly showTeam = computed(() => this.cfg.isCommonEnabled('team'));
  readonly showAnalytics = computed(() => this.cfg.isBusinessFeatureEnabled('analytics'));

  private readonly businessMetrics: Record<
    BusinessKey,
    { revenue: number; bookings: number; projects: number; pending: number; enquiries: number; events: number; color: string }
  > = {
    'luxury-planner': { revenue: 68500, bookings: 18, projects: 4, pending: 14200, enquiries: 12, events: 3, color: '#c9a662' },
    'videography': { revenue: 42000, bookings: 14, projects: 3, pending: 8400, enquiries: 8, events: 2, color: '#5b7a94' },
    'event-production': { revenue: 53200, bookings: 12, projects: 3, pending: 9800, enquiries: 6, events: 2, color: '#b4554a' },
    'wedding-studio': { revenue: 57000, bookings: 21, projects: 4, pending: 11200, enquiries: 11, events: 3, color: '#7d8f69' },
    'rental-business': { revenue: 29400, bookings: 16, projects: 2, pending: 4100, enquiries: 5, events: 2, color: '#b07b2e' },
    'venue': { revenue: 74800, bookings: 15, projects: 3, pending: 12500, enquiries: 9, events: 3, color: '#7c6ea8' },
  };

  readonly activeMetricList = computed(() => {
    const enabled = this.cfg.enabledBusinesses();
    const active = this.cfg.activeBusiness();
    const target = active === 'all' ? enabled : enabled.filter((b) => b.key === active);
    return target.map((b) => ({ biz: b, ...this.businessMetrics[b.key] }));
  });

  readonly visibleKpis = computed<KpiCard[]>(() => {
    const rows = this.activeMetricList();
    const totals = rows.reduce(
      (acc, r) => ({
        revenue: acc.revenue + r.revenue,
        bookings: acc.bookings + r.bookings,
        projects: acc.projects + r.projects,
        pending: acc.pending + r.pending,
        enquiries: acc.enquiries + r.enquiries,
        events: acc.events + r.events,
      }),
      { revenue: 0, bookings: 0, projects: 0, pending: 0, enquiries: 0, events: 0 },
    );

    const cards: KpiCard[] = [];
    if (this.showFinance()) {
      cards.push({
        id: 'revenue',
        label: 'Total Revenue',
        value: `AED ${totals.revenue.toLocaleString('en-US')}`,
        delta: 12.4,
        deltaLabel: 'vs last period',
        icon: 'wallet',
        link: '/finance',
      });
    }
    if (this.showBookings()) {
      cards.push({
        id: 'bookings',
        label: 'Total Bookings',
        value: String(totals.bookings),
        delta: 8.1,
        deltaLabel: 'vs last period',
        icon: 'calendar-check',
        link: '/bookings',
      });
    }
    if (this.showProjects()) {
      cards.push({
        id: 'projects',
        label: 'Active Projects',
        value: String(totals.projects),
        delta: 3.2,
        deltaLabel: 'new this week',
        icon: 'folder',
        link: '/task-management',
      });
    }
    if (this.showFinance()) {
      cards.push({
        id: 'pending',
        label: 'Pending Payments',
        value: `AED ${totals.pending.toLocaleString('en-US')}`,
        delta: -4.6,
        deltaLabel: 'improving',
        icon: 'credit-card',
        link: '/payments',
      });
    }
    if (this.showCrm()) {
      cards.push({
        id: 'enquiries',
        label: 'New Enquiries',
        value: String(totals.enquiries),
        delta: 21.0,
        deltaLabel: 'vs last period',
        icon: 'users',
        link: '/clients',
      });
    }
    if (this.showCalendar()) {
      cards.push({
        id: 'events',
        label: 'Upcoming Events',
        value: String(totals.events),
        delta: 0,
        deltaLabel: 'next 30 days',
        icon: 'calendar',
        link: '/bookings',
      });
    }
    return cards;
  });

  readonly loading = signal(true);
  readonly range = signal<DashboardRange>('30d');
  readonly ranges: { id: DashboardRange; label: string }[] = [
    { id: '7d', label: '7D' },
    { id: '30d', label: '30D' },
    { id: '90d', label: '90D' },
  ];

  // Notification bell state
  bookingsNeedingCrew = signal(0);
  paymentsNeedingFollowUp = signal(0);
  showNotificationDropdown = signal(false);
  private apiSummarySnapshot = signal<any | null>(null);

  totalAttentionCount = computed(
    () => (this.bookingsNeedingCrew() || 0) + (this.paymentsNeedingFollowUp() || 0)
  );

  // Interactive hover state
  hoveredRevIdx = signal<number | null>(null);
  hoveredSliceIdx = signal<number | null>(null);
  hoveredBarIdx = signal<number | null>(null);

  // Greeting & User
  readonly userName = computed(() => {
    const user = this.auth.getUser();
    const raw =
      user?.staff_name ||
      user?.first_name ||
      user?.firstName ||
      user?.email?.split('@')[0] ||
      'there';
    return raw.split(' ')[0];
  });

  readonly greeting = computed(() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  });

  // 6 KPI Cards matching uploaded screenshots
  readonly kpis = signal<KpiCard[]>([
    {
      id: 'revenue',
      label: 'Total Revenue',
      value: 'AED 220,613',
      delta: 12.4,
      deltaLabel: 'vs last period',
      icon: 'wallet',
      link: '/bookings',
    },
    {
      id: 'bookings',
      label: 'Total Bookings',
      value: '76',
      delta: 8.1,
      deltaLabel: 'vs last period',
      icon: 'calendar-check',
      link: '/bookings',
    },
    {
      id: 'projects',
      label: 'Active Projects',
      value: '14',
      delta: 3.2,
      deltaLabel: 'new this week',
      icon: 'folder',
      link: '/production',
    },
    {
      id: 'pending',
      label: 'Pending Payments',
      value: 'AED 45,889',
      delta: -4.6,
      deltaLabel: 'improving',
      icon: 'credit-card',
      link: '/bookings',
    },
    {
      id: 'enquiries',
      label: 'New Enquiries',
      value: '40',
      delta: 21.0,
      deltaLabel: 'vs last period',
      icon: 'users',
      link: '/clients',
    },
    {
      id: 'events',
      label: 'Upcoming Events',
      value: '11',
      delta: 0,
      deltaLabel: 'next 30 days',
      icon: 'calendar',
      link: '/crew-assignments',
    },
  ]);

  // Series per range
  private readonly rangeRevenueMap: Record<DashboardRange, ChartPoint[]> = {
    '7d': [
      { label: 'Mon', value: 14200 },
      { label: 'Tue', value: 18500 },
      { label: 'Wed', value: 12400 },
      { label: 'Thu', value: 24800 },
      { label: 'Fri', value: 21600 },
      { label: 'Sat', value: 31200 },
      { label: 'Sun', value: 26900 },
    ],
    '30d': [
      { label: 'Jul', value: 38500 },
      { label: 'Aug', value: 52000 },
      { label: 'Sep', value: 46800 },
      { label: 'Oct', value: 64200 },
      { label: 'Nov', value: 59400 },
      { label: 'Dec', value: 78900 },
    ],
    '90d': [
      { label: 'Jan', value: 32000 },
      { label: 'Feb', value: 41000 },
      { label: 'Mar', value: 38000 },
      { label: 'Apr', value: 52000 },
      { label: 'May', value: 48000 },
      { label: 'Jun', value: 61000 },
      { label: 'Jul', value: 38500 },
      { label: 'Aug', value: 58500 },
      { label: 'Sep', value: 70500 },
      { label: 'Oct', value: 48500 },
      { label: 'Nov', value: 63000 },
      { label: 'Dec', value: 78900 },
    ],
  };

  readonly revenuePoints = computed(() => this.rangeRevenueMap[this.range()]);

  readonly revenueGeometry = computed(() => {
    const data = this.revenuePoints();
    const padLeft = 48;
    const padRight = 18;
    const padTop = 18;
    const padBottom = 26;
    const w = 620 - padLeft - padRight;
    const h = 230 - padTop - padBottom;
    const maxVal = Math.max(...data.map((d) => d.value), 10000) * 1.1;
    const step = data.length > 1 ? w / (data.length - 1) : w;

    const pts = data.map((d, i) => ({
      ...d,
      x: padLeft + i * step,
      y: padTop + h - (d.value / maxVal) * h,
    }));

    let linePath = '';
    if (pts.length > 0) {
      linePath = `M ${pts[0].x} ${pts[0].y}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const cx = (p0.x + p1.x) / 2;
        linePath += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
      }
    }

    const baseLine = padTop + h;
    const areaPath =
      pts.length > 0
        ? `${linePath} L ${pts[pts.length - 1].x} ${baseLine} L ${pts[0].x} ${baseLine} Z`
        : '';

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
      y: padTop + h - ratio * h,
      label: `₹${Math.round((maxVal * ratio) / 1000)}k`,
    }));

    return { pts, linePath, areaPath, yTicks, baseLine, padLeft, rightEdge: 620 - padRight };
  });

  readonly hoveredRevPoint = computed(() => {
    const idx = this.hoveredRevIdx();
    if (idx === null) return null;
    return this.revenueGeometry().pts[idx] ?? null;
  });

  // Booking status doughnut (total 94 matching screenshot)
  readonly statusRaw = signal([
    { label: 'Confirmed', value: 46, color: '#7d8f69' },
    { label: 'Pending', value: 18, color: '#c9a86a' },
    { label: 'Completed', value: 24, color: '#5b7d9e' },
    { label: 'Cancelled', value: 6, color: '#b4554a' },
  ]);

  readonly totalBookingsStatus = computed(() =>
    this.statusRaw().reduce((sum, s) => sum + s.value, 0)
  );

  readonly statusSlices = computed<StatusSlice[]>(() => {
    const items = this.statusRaw();
    const total = this.totalBookingsStatus() || 1;
    const c = 2 * Math.PI * 52;
    let offset = 0;

    return items.map((item) => {
      const frac = item.value / total;
      const seg = Math.max(frac * c - 2, 0);
      const slice: StatusSlice = {
        ...item,
        dashArray: `${seg} ${c}`,
        dashOffset: -offset,
      };
      offset += frac * c;
      return slice;
    });
  });

  readonly hoveredSlice = computed(() => {
    const idx = this.hoveredSliceIdx();
    if (idx === null) return null;
    const item = this.statusRaw()[idx];
    if (!item) return null;
    return {
      ...item,
      pct: Math.round((item.value / (this.totalBookingsStatus() || 1)) * 100),
    };
  });

  // Monthly bookings bar chart
  readonly monthlyBookings = signal<ChartPoint[]>([
    { label: 'Jul', value: 12 },
    { label: 'Aug', value: 18 },
    { label: 'Sep', value: 15 },
    { label: 'Oct', value: 24 },
    { label: 'Nov', value: 21 },
    { label: 'Dec', value: 28 },
  ]);

  readonly maxMonthlyBooking = computed(() =>
    Math.max(...this.monthlyBookings().map((b) => b.value), 1)
  );

  // Business performance by category (driven by enabled / active businesses)
  readonly categoryPerformance = computed<CategoryPerf[]>(() =>
    this.activeMetricList().map((r) => ({
      label: r.biz.shortName,
      value: r.revenue,
      color: r.color,
    })),
  );

  readonly maxCategoryValue = computed(() =>
    Math.max(...this.categoryPerformance().map((c) => c.value), 1)
  );

  // Upcoming events list (matching screenshot)
  readonly upcomingEvents = signal<UpcomingEventItem[]>([
    {
      id: '1',
      day: '28',
      month: 'Dec',
      title: 'Nora & Fahad — Palace Wedding',
      time: '16:00',
      location: 'Jumeirah Beach',
      status: 'confirmed',
      link: '/bookings',
    },
    {
      id: '2',
      day: '04',
      month: 'Jan',
      title: 'Lumina Product Launch Film',
      time: '09:30',
      location: 'Dubai Media City',
      status: 'confirmed',
      link: '/bookings',
    },
    {
      id: '3',
      day: '09',
      month: 'Jan',
      title: 'Al Noor Ramadan Iftar',
      time: '18:30',
      location: 'City Walk',
      status: 'pending',
      link: '/bookings',
    },
    {
      id: '4',
      day: '12',
      month: 'Jan',
      title: 'Sara & Omar Pre-Wedding Shoot',
      time: '07:00',
      location: 'Al Fahidi',
      status: 'confirmed',
      link: '/bookings',
    },
    {
      id: '5',
      day: '17',
      month: 'Jan',
      title: 'Corporate Gala — Stage & Lighting',
      time: '19:00',
      location: 'Grand Hyatt',
      status: 'pending',
      link: '/bookings',
    },
  ]);

  // Recent activity feed (matching screenshot)
  readonly recentActivities = signal<ActivityItem[]>([
    {
      id: 'a1',
      actor: 'Ava Rose',
      action: 'approved quotation',
      target: 'QT-2041 · Palace Wedding',
      time: '12 min ago',
    },
    {
      id: 'a2',
      actor: 'Karim Haddad',
      action: 'uploaded 48 photos to',
      target: 'Client Gallery · Sara & Omar',
      time: '1 hr ago',
    },
    {
      id: 'a3',
      actor: 'System',
      action: 'payment received — AED 12,500 from',
      target: 'Lumen Retail Group',
      time: '2 hrs ago',
    },
    {
      id: 'a4',
      actor: 'Lina Nasser',
      action: 'created task',
      target: 'Final album proof · QT-1987',
      time: '3 hrs ago',
    },
    {
      id: 'a5',
      actor: 'Omar Farouk',
      action: 'confirmed booking for',
      target: 'Desert Tent Package',
      time: '5 hrs ago',
    },
    {
      id: 'a6',
      actor: 'Maya Chen',
      action: 'sent contract to',
      target: 'Lumina Productions',
      time: '6 hrs ago',
    },
  ]);

  // Team workload (matching screenshot)
  readonly teamWorkload = signal<TeamMemberItem[]>([
    { name: 'Ava Rose', role: 'Lead Planner', workload: 72 },
    { name: 'Karim Haddad', role: 'Lead Shooter', workload: 90 },
    { name: 'Lina Nasser', role: 'Coordinator', workload: 73 },
    { name: 'Omar Farouk', role: 'Editor', workload: 46 },
    { name: 'Sara Mansour', role: 'Studio Mgr', workload: 87 },
    { name: 'Yusuf Ali', role: 'Finance', workload: 42 },
  ]);

  // AI Insights
  readonly aiInsights = signal<AiInsightItem[]>([
    {
      id: 'i1',
      title: 'Crew gap on upcoming peak weekend',
      body: 'Two Sangeet events next week still need a Drone Operator. Assign early to avoid overtime fees.',
      impact: 'high',
      cta: 'Open Crew Board',
      link: '/crew-assignments',
    },
    {
      id: 'i2',
      title: 'Follow up on milestone invoices',
      body: 'Collecting pending pre-event installments can lift this month’s cash flow by up to 22%.',
      impact: 'high',
      cta: 'View Bookings',
      link: '/bookings',
    },
    {
      id: 'i3',
      title: 'Editing queue nearing capacity',
      body: 'Sayan Ghosh is at 92% capacity. Consider routing highlight reels to a backup editor.',
      impact: 'medium',
      cta: 'Production Board',
      link: '/production',
    },
    {
      id: 'i4',
      title: 'Archive completed raw footage',
      body: 'Move delivered weddings older than 60 days to Deep Archive to keep active storage lean.',
      impact: 'low',
      cta: 'Manage Storage',
      link: '/storage',
    },
  ]);

  ngOnInit(): void {
    this.loadSummary();
  }

  setRange(range: DashboardRange): void {
    if (this.range() === range) return;
    this.range.set(range);
    this.hoveredRevIdx.set(null);
    this.hoveredSliceIdx.set(null);
    this.hoveredBarIdx.set(null);
    this.applyRangeData(range);
  }

  private applyRangeData(range: DashboardRange): void {
    const scale = range === '7d' ? 0.28 : range === '30d' ? 1 : 2.65;
    const s = this.apiSummarySnapshot();

    if (s) {
      this.kpis.set([
        {
          id: 'revenue',
          label: 'Total Revenue',
          value: `₹${Math.round((s.bookingValue || 0) * scale).toLocaleString('en-IN')}`,
          delta: range === '7d' ? 6.8 : range === '30d' ? 12.4 : 19.2,
          deltaLabel: `₹${Math.round((s.paidRevenue || 0) * scale).toLocaleString('en-IN')} collected`,
          icon: 'wallet',
          link: '/bookings',
        },
        {
          id: 'bookings',
          label: 'Total Bookings',
          value: String(Math.max(Math.round((s.totalBookings || s.activeBookings || 0) * scale), 1)),
          delta: range === '7d' ? 4.2 : range === '30d' ? 8.1 : 14.5,
          deltaLabel: `${s.activeBookings || 0} active`,
          icon: 'calendar-check',
          link: '/bookings',
        },
        {
          id: 'projects',
          label: 'Active Projects',
          value: String(Math.max(Math.round((s.activeJobs || 0) * (range === '7d' ? 0.6 : range === '30d' ? 1 : 1.8)), 0)),
          delta: range === '7d' ? 1.5 : range === '30d' ? 3.2 : 7.4,
          deltaLabel: `${s.completedJobs || 0} completed`,
          icon: 'folder',
          link: '/production',
        },
        {
          id: 'pending',
          label: 'Pending Payments',
          value: `₹${Math.round((s.outstandingValue || 0) * scale).toLocaleString('en-IN')}`,
          delta: range === '7d' ? -2.1 : range === '30d' ? -4.6 : -8.3,
          deltaLabel: `${s.outstandingInvoices || 0} invoices`,
          icon: 'credit-card',
          link: '/bookings',
        },
        {
          id: 'enquiries',
          label: 'Need Crew',
          value: String(s.unassignedCrewEvents || 0),
          delta: s.unassignedCrewEvents > 0 ? 5.0 : 0,
          deltaLabel: 'unassigned events',
          icon: 'users',
          link: '/crew-assignments',
        },
        {
          id: 'events',
          label: 'Upcoming Events',
          value: String(Math.max(Math.round((s.upcomingEvents || 0) * (range === '7d' ? 0.4 : range === '30d' ? 1 : 2.1)), 0)),
          delta: 0,
          deltaLabel: range === '7d' ? 'next 7 days' : range === '30d' ? 'next 30 days' : 'next 90 days',
          icon: 'calendar',
          link: '/bookings',
        },
      ]);

      if ((s.totalBookings || 0) > 0) {
        this.statusRaw.set([
          { label: 'Confirmed', value: Math.max(Math.round((s.activeBookings || 1) * scale), 1), color: '#7d8f69' },
          { label: 'Pending', value: Math.max(Math.round((s.unassignedCrewEvents || 0) * scale), 0), color: '#c9a86a' },
          { label: 'Completed', value: Math.max(Math.round((s.completedJobs || 0) * scale), 0), color: '#5b7d9e' },
          { label: 'Cancelled', value: range === '90d' ? 2 : range === '30d' ? 1 : 0, color: '#b4554a' },
        ]);
      }
    } else {
      const presets: Record<DashboardRange, { kpis: KpiCard[]; status: { label: string; value: number; color: string }[]; bars: ChartPoint[]; cat: number }> = {
        '7d': {
          kpis: [
            { id: 'revenue', label: 'Total Revenue', value: 'AED 64,200', delta: 6.8, deltaLabel: 'vs last 7 days', icon: 'wallet', link: '/bookings' },
            { id: 'bookings', label: 'Total Bookings', value: '19', delta: 4.5, deltaLabel: 'vs last 7 days', icon: 'calendar-check', link: '/bookings' },
            { id: 'projects', label: 'Active Projects', value: '8', delta: 2.1, deltaLabel: 'new this week', icon: 'folder', link: '/production' },
            { id: 'pending', label: 'Pending Payments', value: 'AED 12,450', delta: -2.4, deltaLabel: 'improving', icon: 'credit-card', link: '/bookings' },
            { id: 'enquiries', label: 'New Enquiries', value: '14', delta: 15.0, deltaLabel: 'vs last 7 days', icon: 'users', link: '/clients' },
            { id: 'events', label: 'Upcoming Events', value: '4', delta: 0, deltaLabel: 'next 7 days', icon: 'calendar', link: '/crew-assignments' },
          ],
          status: [
            { label: 'Confirmed', value: 11, color: '#7d8f69' },
            { label: 'Pending', value: 4, color: '#c9a86a' },
            { label: 'Completed', value: 6, color: '#5b7d9e' },
            { label: 'Cancelled', value: 1, color: '#b4554a' },
          ],
          bars: [
            { label: 'Mon', value: 2 },
            { label: 'Tue', value: 4 },
            { label: 'Wed', value: 3 },
            { label: 'Thu', value: 5 },
            { label: 'Fri', value: 4 },
            { label: 'Sat', value: 7 },
          ],
          cat: 18400,
        },
        '30d': {
          kpis: [
            { id: 'revenue', label: 'Total Revenue', value: 'AED 220,613', delta: 12.4, deltaLabel: 'vs last period', icon: 'wallet', link: '/bookings' },
            { id: 'bookings', label: 'Total Bookings', value: '76', delta: 8.1, deltaLabel: 'vs last period', icon: 'calendar-check', link: '/bookings' },
            { id: 'projects', label: 'Active Projects', value: '14', delta: 3.2, deltaLabel: 'new this week', icon: 'folder', link: '/production' },
            { id: 'pending', label: 'Pending Payments', value: 'AED 45,889', delta: -4.6, deltaLabel: 'improving', icon: 'credit-card', link: '/bookings' },
            { id: 'enquiries', label: 'New Enquiries', value: '40', delta: 21.0, deltaLabel: 'vs last period', icon: 'users', link: '/clients' },
            { id: 'events', label: 'Upcoming Events', value: '11', delta: 0, deltaLabel: 'next 30 days', icon: 'calendar', link: '/crew-assignments' },
          ],
          status: [
            { label: 'Confirmed', value: 46, color: '#7d8f69' },
            { label: 'Pending', value: 18, color: '#c9a86a' },
            { label: 'Completed', value: 24, color: '#5b7d9e' },
            { label: 'Cancelled', value: 6, color: '#b4554a' },
          ],
          bars: [
            { label: 'Jul', value: 12 },
            { label: 'Aug', value: 18 },
            { label: 'Sep', value: 15 },
            { label: 'Oct', value: 24 },
            { label: 'Nov', value: 21 },
            { label: 'Dec', value: 28 },
          ],
          cat: 57000,
        },
        '90d': {
          kpis: [
            { id: 'revenue', label: 'Total Revenue', value: 'AED 594,800', delta: 18.9, deltaLabel: 'vs last quarter', icon: 'wallet', link: '/bookings' },
            { id: 'bookings', label: 'Total Bookings', value: '214', delta: 14.2, deltaLabel: 'vs last quarter', icon: 'calendar-check', link: '/bookings' },
            { id: 'projects', label: 'Active Projects', value: '29', delta: 6.4, deltaLabel: 'in pipeline', icon: 'folder', link: '/production' },
            { id: 'pending', label: 'Pending Payments', value: 'AED 92,140', delta: -8.1, deltaLabel: 'improving', icon: 'credit-card', link: '/bookings' },
            { id: 'enquiries', label: 'New Enquiries', value: '118', delta: 27.5, deltaLabel: 'vs last quarter', icon: 'users', link: '/clients' },
            { id: 'events', label: 'Upcoming Events', value: '26', delta: 0, deltaLabel: 'next 90 days', icon: 'calendar', link: '/crew-assignments' },
          ],
          status: [
            { label: 'Confirmed', value: 124, color: '#7d8f69' },
            { label: 'Pending', value: 42, color: '#c9a86a' },
            { label: 'Completed', value: 78, color: '#5b7d9e' },
            { label: 'Cancelled', value: 12, color: '#b4554a' },
          ],
          bars: [
            { label: 'Jul', value: 28 },
            { label: 'Aug', value: 36 },
            { label: 'Sep', value: 31 },
            { label: 'Oct', value: 45 },
            { label: 'Nov', value: 42 },
            { label: 'Dec', value: 54 },
          ],
          cat: 148000,
        },
      };

      const p = presets[range];
      this.kpis.set(p.kpis);
      this.statusRaw.set(p.status);
      this.monthlyBookings.set(p.bars);
    }
  }

  toggleNotificationDropdown(): void {
    this.showNotificationDropdown.update((v) => !v);
  }

  closeNotificationDropdown(): void {
    this.showNotificationDropdown.set(false);
  }

  initials(name: string): string {
    return name
      .split(' ')
      .map((part) => part.charAt(0))
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }

  private loadSummary(): void {
    this.loading.set(true);
    this.dashboardService.getSummary().subscribe({
      next: (res) => {
        this.loading.set(false);
        if (!res?.success || !res.summary) return;
        const s = res.summary;
        this.apiSummarySnapshot.set(s);

        this.bookingsNeedingCrew.set(s.unassignedCrewEvents || 0);
        this.paymentsNeedingFollowUp.set(s.outstandingInvoices || 0);
        this.applyRangeData(this.range());

        if (res.unassignedEvents && res.unassignedEvents.length > 0) {
          this.upcomingEvents.set(
            res.unassignedEvents.slice(0, 4).map((ev: any, idx: number) => {
              const dt = ev.event_date ? new Date(ev.event_date) : new Date();
              return {
                id: String(ev.booking_id || idx),
                day: String(dt.getDate()).padStart(2, '0'),
                month: dt.toLocaleString('en-US', { month: 'short' }),
                title: ev.client_name || ev.event_name || 'Wedding Event',
                time: ev.event_name || 'Scheduled',
                location: ev.venue || 'Venue TBD',
                status: 'pending',
                link: ev.booking_id ? `/bookings/${ev.booking_id}` : '/bookings',
              };
            })
          );
        }
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }
}
