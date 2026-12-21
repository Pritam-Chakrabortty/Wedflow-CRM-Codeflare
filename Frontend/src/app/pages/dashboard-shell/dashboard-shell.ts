import { Component, viewChild, OnInit, inject, computed, signal } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { Sidebar } from '../../components/sidebar/sidebar';
import { CrmBreadcrumb } from '../../components/crm-breadcrumb/crm-breadcrumb';
import { Auth } from '../../services/auth';

interface OrgOption {
  id: string;
  name: string;
  plan: string;
  meta: string;
}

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
  sidebar = viewChild(Sidebar);

  readonly organizations: OrgOption[] = [
    { id: 'org-a', name: 'Company A · Lumiere Studio', plan: 'Growth plan', meta: '1 businesses · 12 members' },
    { id: 'org-b', name: 'Company B · Amara Events & Venues', plan: 'Scale plan', meta: '3 businesses · 18 members' },
    { id: 'org-c', name: 'Company C · ABC Event Group (All 6)', plan: 'Enterprise plan', meta: '6 businesses · 45 members' },
  ];

  readonly categories: string[] = [
    'All businesses',
    'Wedding Studio',
    'Videography',
    'Luxury Planner',
    'Event Production',
    'Rental Business',
    'Venue',
  ];

  readonly units: string[] = ['All Units', 'Kolkata HQ', 'Mumbai Unit', 'Destination Team'];

  selectedOrg = signal<OrgOption>(this.organizations[0]);
  selectedCategory = signal<string>('Wedding Studio');
  selectedUnit = signal<string>('All Units');
  searchQuery = signal<string>('');

  orgMenuOpen = signal(false);
  categoryMenuOpen = signal(false);
  unitMenuOpen = signal(false);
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
    this.userMenuOpen.set(false);
  }

  toggleOrgMenu(): void {
    const next = !this.orgMenuOpen();
    this.closeAllMenus();
    this.orgMenuOpen.set(next);
  }

  selectOrg(org: OrgOption): void {
    this.selectedOrg.set(org);
    this.orgMenuOpen.set(false);
  }

  toggleCategoryMenu(): void {
    const next = !this.categoryMenuOpen();
    this.closeAllMenus();
    this.categoryMenuOpen.set(next);
  }

  selectCategory(cat: string): void {
    this.selectedCategory.set(cat);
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
