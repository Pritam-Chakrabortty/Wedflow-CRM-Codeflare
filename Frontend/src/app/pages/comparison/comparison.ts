import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Navbar } from '../../components/navbar/navbar';
import { Footer } from '../../components/footer/footer';
import { SeoService } from '../../services/seo.service';

export type CompetitorKey = 'studio-ninja' | 'rundown-pro' | 'excel-whatsapp';

interface ComparisonRow {
  readonly feature: string;
  readonly wedflow: string;
  readonly competitor: string;
}

interface CompetitorComparison {
  readonly key: CompetitorKey;
  readonly label: string;
  readonly competitorName: string;
  readonly headline: string;
  readonly summary: string;
  readonly rows: readonly ComparisonRow[];
}

@Component({
  selector: 'app-comparison',
  imports: [RouterModule, Navbar, Footer],
  templateUrl: './comparison.html',
  styleUrl: './comparison.scss',
})
export class Comparison implements OnInit {
  private readonly seo = inject(SeoService);
  activeCompetitor = signal<CompetitorKey>('studio-ninja');

  ngOnInit(): void {
    this.seo.updatePageSeo({
      title: 'WedFlow CRM vs Studio Ninja, Rundown.pro & Excel — Comparison',
      description:
        'Side-by-side comparison of WedFlow CRM against Studio Ninja, Rundown.pro, and manual Excel & WhatsApp workflows for wedding photography studios.',
      path: '/compare',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Comparison', path: '/compare' },
      ],
      pageType: 'WebPage',
    });
  }

  readonly competitors: readonly CompetitorComparison[] = [
    {
      key: 'studio-ninja',
      label: 'vs Studio Ninja',
      competitorName: 'Studio Ninja',
      headline: 'Built for multi-day wedding crews, not just solo shooters.',
      summary:
        'Studio Ninja is great for solo photographers. WedFlow CRM goes further with day-wise crew assignments, freelance hiring, and storage tracking.',
      rows: [
        {
          feature: 'Multi-day crew assignment',
          wedflow: 'Per-stage roles (Mehendi, Sangeet, Wedding) with % filled',
          competitor: 'Basic job & shoot date tracking',
        },
        {
          feature: 'Freelance marketplace',
          wedflow: 'Find photographers, drone & editors by city',
          competitor: 'Not included',
        },
        {
          feature: 'Packages & payment milestones',
          wedflow: 'Day-wise crew needs, deliverables & % schedule',
          competitor: 'Standard packages & invoices',
        },
        {
          feature: 'Storage & Deep Archive',
          wedflow: 'Track Raw/Edited files & archive per booking',
          competitor: 'External link notes only',
        },
        {
          feature: 'Regional pricing',
          wedflow: 'India (INR ₹) and Global (USD $)',
          competitor: 'USD pricing only',
        },
      ],
    },
    {
      key: 'rundown-pro',
      label: 'vs Rundown.pro',
      competitorName: 'Rundown.pro',
      headline: 'Made for photography & film studios instead of event planners.',
      summary:
        'Rundown.pro focuses on wedding planners and timelines. WedFlow CRM is built specifically for shooting crews, post-production, and footage delivery.',
      rows: [
        {
          feature: 'Studio team roles',
          wedflow: 'Photographers, Cinematographers, Drone & Editors with OTP login',
          competitor: 'Built for wedding planners & coordinators',
        },
        {
          feature: 'Crew assignment board',
          wedflow: 'Pending roles, % filled & overdue / days-left badges',
          competitor: 'Vendor list & event timeline only',
        },
        {
          feature: 'Freelance marketplace',
          wedflow: 'Browse & post work requests when short on crew',
          competitor: 'Not included',
        },
        {
          feature: 'Raw / Edited storage tracking',
          wedflow: 'Per-booking storage usage & Deep Archive restore',
          competitor: 'Not included',
        },
        {
          feature: 'Excel import / export',
          wedflow: 'Built-in Excel import/export with templates',
          competitor: 'Manual project setup',
        },
      ],
    },
    {
      key: 'excel-whatsapp',
      label: 'vs Excel & WhatsApp',
      competitorName: 'Excel & WhatsApp',
      headline: 'Replace scattered chat groups and sheets with one clean system.',
      summary:
        'Spreadsheets and WhatsApp work until wedding season gets busy. WedFlow CRM keeps every booking, crew call, and drive status in one place.',
      rows: [
        {
          feature: 'Bookings & payments',
          wedflow: 'Searchable ledger with color-coded payment stages',
          competitor: 'Manual Excel rows & color-coded cells',
        },
        {
          feature: 'Crew confirmations',
          wedflow: 'Live Crew Board showing filled & open roles',
          competitor: 'Scrolling through multiple WhatsApp groups',
        },
        {
          feature: 'Client & crew reminders',
          wedflow: 'Automated reminders & pre-event crew mails',
          competitor: 'Typed and forwarded manually',
        },
        {
          feature: 'Footage & archive tracking',
          wedflow: 'Raw/Edited status & Deep Archive per Booking ID',
          competitor: 'Hard-drive stickers and memory',
        },
        {
          feature: 'Team access',
          wedflow: 'Role-based access with passwordless email OTP',
          competitor: 'Shared spreadsheets & chat links',
        },
      ],
    },
  ];

  readonly currentComparison = computed(() => {
    const key = this.activeCompetitor();
    return this.competitors.find((item) => item.key === key) ?? this.competitors[0];
  });

  selectCompetitor(key: CompetitorKey): void {
    this.activeCompetitor.set(key);
  }
}
