import { Component, computed, inject } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';

export interface CrmCrumb {
  label: string;
  url: string;
}

const ROUTE_LABELS: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/feature-disabled': 'Feature Not Enabled',
  '/ai': 'WedFlow AI',
  '/services-packages': 'Services & Packages',
  '/quotations': 'Quotations',
  '/contracts': 'Contracts',
  '/event-timeline': 'Event Timeline',
  '/task-management': 'Task Management',
  '/team-management': 'Team Management',
  '/attendance': 'Attendance',
  '/leave-management': 'Leave Management',
  '/performance': 'Performance',
  '/finance': 'Finance Overview',
  '/payments': 'Payments',
  '/invoices': 'Invoices',
  '/expenses': 'Expenses',
  '/budgets': 'Budgets',
  '/vendor-payments': 'Vendor Payments',
  '/refunds': 'Refunds',
  '/tax-reports': 'Tax Reports',
  '/profitability': 'Profitability',
  '/inbox': 'Inbox',
  '/templates': 'Templates',
  '/automation': 'Automation',
  '/documents': 'Documents',
  '/media-storage': 'Media Storage',
  '/reports': 'Reports & Analytics',
  '/workspace/shoot-management': 'Shoot Management',
  '/workspace/packages': 'Packages',
  '/workspace/crew-assignment': 'Crew Assignment',
  '/workspace/photo-selection': 'Photo Selection',
  '/workspace/editing-workflow': 'Editing Workflow',
  '/workspace/album-design': 'Album Design',
  '/workspace/quality-control': 'Quality Control',
  '/workspace/client-gallery': 'Client Gallery',
  '/workspace/media-storage': 'Media Storage',
  '/workspace/archive-management': 'Archive Management',
  '/workspace/analytics': 'Analytics',
  '/workspace/gear-management': 'Gear Management',
  '/clients': 'Clients',
  '/bookings': 'Bookings',
  '/packages': 'Packages',
  '/crew-assignments': 'Crew Assign',
  '/equipment': 'Equipment',
  '/marketplace': 'Marketplace',
  '/production': 'Post-Production',
  '/workflow-board': 'Workflow Board',
  '/storage': 'Media Storage',
  '/users': 'User Management',
  '/settings': 'Settings',
  '/gallery': 'Gallery',
  '/delivery': 'Delivery',
};

@Component({
  selector: 'app-crm-breadcrumb',
  standalone: true,
  imports: [RouterLink],
  template: `
    <nav class="wf-crm-breadcrumb" aria-label="Breadcrumb">
      @for (crumb of crumbs(); track crumb.url; let last = $last) {
        @if (!last) {
          <a [routerLink]="crumb.url" class="wf-crm-breadcrumb__link">{{ crumb.label }}</a>
          <span class="wf-crm-breadcrumb__sep" aria-hidden="true">/</span>
        } @else {
          <span class="wf-crm-breadcrumb__current" aria-current="page">{{ crumb.label }}</span>
        }
      }
    </nav>
  `,
  styles: `
    .wf-crm-breadcrumb {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.45rem;
      font-size: 0.78rem;
      color: var(--wf-ink-muted, #6b6e72);
    }
    .wf-crm-breadcrumb__link {
      color: var(--wf-ink-muted, #6b6e72);
      text-decoration: none;
      transition: color 0.15s ease;
    }
    .wf-crm-breadcrumb__link:hover {
      color: var(--wf-sage-strong, #5f7050);
    }
    .wf-crm-breadcrumb__sep {
      color: var(--wf-line-strong, #ddd6c7);
    }
    .wf-crm-breadcrumb__current {
      color: var(--wf-ink, #2b2d30);
      font-weight: 600;
    }
    :host-context(html:not(.light)) .wf-crm-breadcrumb__current {
      color: #f5f2eb;
    }
    :host-context(html:not(.light)) .wf-crm-breadcrumb__link {
      color: #a8a29e;
    }
  `,
})
export class CrmBreadcrumb {
  private readonly router = inject(Router);

  private readonly navEnd = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  readonly crumbs = computed<CrmCrumb[]>(() => {
    const cleanUrl = this.navEnd().split('?')[0].split('#')[0];
    const segments = cleanUrl.split('/').filter(Boolean);

    if (segments.length === 0 || (segments.length === 1 && segments[0] === 'dashboard')) {
      return [{ label: 'Dashboard', url: '/dashboard' }];
    }

    const list: CrmCrumb[] = [{ label: 'Dashboard', url: '/dashboard' }];
    let currentPath = '';

    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      currentPath += '/' + seg;
      const mapped = ROUTE_LABELS[currentPath];

      if (mapped && mapped !== 'Dashboard') {
        list.push({ label: mapped, url: currentPath });
      } else if (i > 0) {
        // Dynamic detail ID (e.g., /bookings/123 or /gallery/45)
        const parent = '/' + segments[i - 1];
        const label =
          parent === '/bookings'
            ? `Booking #${seg}`
            : parent === '/gallery'
              ? `Gallery #${seg}`
              : parent === '/delivery'
                ? `Delivery #${seg}`
                : seg;
        list.push({ label, url: currentPath });
      }
    }

    return list;
  });
}
