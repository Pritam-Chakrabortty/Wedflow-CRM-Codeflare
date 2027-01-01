import { Component, viewChild, OnInit, inject, computed, signal } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { Sidebar } from '../../components/sidebar/sidebar';
import { CrmBreadcrumb } from '../../components/crm-breadcrumb/crm-breadcrumb';
import { Auth } from '../../services/auth';
import {
  BusinessKey,
  OrgOption,
  WorkspaceConfigService,
} from '../../services/workspace-config.service';

export type NotificationIcon = 'booking' | 'payment' | 'enquiry' | 'contract' | 'gallery';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  icon: NotificationIcon;
  unread: boolean;
  route: string;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-1',
    title: 'Booking confirmed',
    message: 'Nora & Fahad — Palace Wedding · Dec 18',
    time: '12m',
    icon: 'booking',
    unread: true,
    route: '/bookings',
  },
  {
    id: 'n-2',
    title: 'Payment received',
    message: 'AED 12,500 from Lumen Retail Group',
    time: '2h',
    icon: 'payment',
    unread: true,
    route: '/payments',
  },
  {
    id: 'n-3',
    title: 'New enquiry',
    message: 'Wedding package inquiry via website',
    time: '5h',
    icon: 'enquiry',
    unread: true,
    route: '/clients',
  },
  {
    id: 'n-4',
    title: 'Contract signed',
    message: 'Lumina Productions · QT-2044',
    time: '1d',
    icon: 'contract',
    unread: false,
    route: '/contracts',
  },
  {
    id: 'n-5',
    title: 'Gallery ready',
    message: 'Sara & Omar pre-wedding shoot — 48 photos',
    time: '1d',
    icon: 'gallery',
    unread: false,
    route: '/media-storage',
  },
];

@Component({
  selector: 'app-dashboard-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Sidebar, CrmBreadcrumb],
  templateUrl: './dashboard-shell.html',
  styleUrl: './dashboard-shell.scss',
})
export class DashboardShell implements OnInit {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  readonly cfg = inject(WorkspaceConfigService);
  sidebar = viewChild(Sidebar);

  readonly organizations = this.cfg.organizations;
  readonly selectedOrg = this.cfg.selectedOrg;
  readonly enabledBusinesses = this.cfg.enabledBusinesses;
  readonly activeBusiness = this.cfg.activeBusiness;
  readonly activeBusinessLabel = this.cfg.activeBusinessLabel;
  readonly hasAnyBusinessEnabled = this.cfg.hasAnyBusinessEnabled;

  readonly units: string[] = ['All Units', 'Kolkata HQ', 'Mumbai Unit', 'Destination Team'];

  selectedUnit = signal<string>('All Units');
  searchQuery = signal<string>('');

  readonly notifications = signal<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  readonly unreadCount = computed(() => this.notifications().filter((n) => n.unread).length);

  orgMenuOpen = signal(false);
  categoryMenuOpen = signal(false);
  unitMenuOpen = signal(false);
  notifMenuOpen = signal(false);
  userMenuOpen = signal(false);

  isDarkMode = false;

  ngOnInit(): void {
    const savedTheme = localStorage.getItem('wedflow_theme');
    this.isDarkMode = savedTheme === 'dark';
    document.documentElement.classList.toggle('light', !this.isDarkMode);
  }

  toggleMobileSidebar(): void {
    const sidebar = this.sidebar();
    if (sidebar) {
      sidebar.isMobileOpen = !sidebar.isMobileOpen;
    }
  }

  toggleTheme(): void {
    this.isDarkMode = !this.isDarkMode;
    document.documentElement.classList.toggle('light', !this.isDarkMode);
    localStorage.setItem('wedflow_theme', this.isDarkMode ? 'dark' : 'light');
  }

  closeAllMenus(): void {
    this.orgMenuOpen.set(false);
    this.categoryMenuOpen.set(false);
    this.unitMenuOpen.set(false);
    this.notifMenuOpen.set(false);
    this.userMenuOpen.set(false);
  }

  toggleOrgMenu(): void {
    const next = !this.orgMenuOpen();
    this.closeAllMenus();
    this.orgMenuOpen.set(next);
  }

  selectOrg(org: OrgOption): void {
    this.cfg.selectOrg(org.id);
    this.orgMenuOpen.set(false);
  }

  toggleCategoryMenu(): void {
    const next = !this.categoryMenuOpen();
    this.closeAllMenus();
    this.categoryMenuOpen.set(next);
  }

  selectCategory(cat: 'all' | BusinessKey): void {
    this.cfg.setActiveBusiness(cat);
    this.categoryMenuOpen.set(false);
  }

  toggleUnitMenu(): void {
    const next = !this.unitMenuOpen();
    this.closeAllMenus();
    this.unitMenuOpen.set(next);
  }

  selectUnit(unit: string): void {
    this.selectedUnit.set(unit);
    this.unitMenuOpen.set(false);
  }

  toggleNotifMenu(): void {
    const next = !this.notifMenuOpen();
    this.closeAllMenus();
    this.notifMenuOpen.set(next);
  }

  markAllRead(): void {
    this.notifications.update((list) => list.map((n) => ({ ...n, unread: false })));
  }

  openNotification(item: NotificationItem): void {
    this.notifications.update((list) =>
      list.map((n) => (n.id === item.id ? { ...n, unread: false } : n)),
    );
    this.notifMenuOpen.set(false);
    this.router.navigate([item.route]);
  }

  toggleUserMenu(): void {
    const next = !this.userMenuOpen();
    this.closeAllMenus();
    this.userMenuOpen.set(next);
  }

  logout(): void {
    this.auth.clearSession();
    this.router.navigate(['/login']);
  }

  currentUser = computed(() => this.auth.getUser());

  userName = computed(() => {
    const user = this.currentUser();
    if (!user) return 'User';
    return (
      user.staff_name ||
      `${user.first_name || ''} ${user.last_name || ''}`.trim() ||
      user.email?.split('@')[0] ||
      'User'
    );
  });

  userInitial = computed(() => this.userName().charAt(0).toUpperCase() || 'U');
}
