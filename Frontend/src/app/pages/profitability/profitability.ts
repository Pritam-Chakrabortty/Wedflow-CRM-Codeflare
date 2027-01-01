import { Component, signal } from '@angular/core';

interface MarginBar {
  label: string;
  pct: number;
  color: string;
}

interface ProjectPnlRow {
  project: string;
  category: string;
  revenue: number;
  cost: number;
  margin: number;
  marginPct: number;
  status: 'Active' | 'Delivered';
}

@Component({
  selector: 'app-profitability',
  standalone: true,
  templateUrl: './profitability.html',
  styleUrl: './profitability.scss',
})
export class Profitability {
  readonly xTicks = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  hoveredMargin = signal<MarginBar | null>(null);

  readonly margins: MarginBar[] = [
    { label: 'Planning', pct: 52, color: '#7d8f69' },
    { label: 'Videography', pct: 60, color: '#8aa0c2' },
    { label: 'Studio', pct: 63, color: '#c9a662' },
    { label: 'Production', pct: 42, color: '#aab8a2' },
    { label: 'Venue', pct: 22, color: '#c98989' },
    { label: 'Rental', pct: 48, color: '#b0a6c4' },
  ];

  readonly projects: ProjectPnlRow[] = [
    {
      project: 'Palace Wedding — Noor & Fahad',
      category: 'Planning',
      revenue: 85000,
      cost: 41000,
      margin: 44000,
      marginPct: 52,
      status: 'Active',
    },
    {
      project: 'Al Noor Ramadan film',
      category: 'Videography',
      revenue: 62000,
      cost: 24800,
      margin: 37200,
      marginPct: 60,
      status: 'Active',
    },
    {
      project: 'Sara & Omar album package',
      category: 'Studio',
      revenue: 18500,
      cost: 6800,
      margin: 11700,
      marginPct: 63,
      status: 'Delivered',
    },
    {
      project: 'Lumina Retail launch',
      category: 'Production',
      revenue: 54000,
      cost: 31200,
      margin: 22800,
      marginPct: 42,
      status: 'Active',
    },
    {
      project: 'City Walk venue — NYE gala',
      category: 'Venue',
      revenue: 60000,
      cost: 46800,
      margin: 13200,
      marginPct: 22,
      status: 'Active',
    },
    {
      project: 'Desert iftar package',
      category: 'Rental',
      revenue: 22500,
      cost: 11700,
      margin: 10800,
      marginPct: 48,
      status: 'Delivered',
    },
  ];

  money(v: number): string {
    return 'AED ' + v.toLocaleString('en-US');
  }
}
