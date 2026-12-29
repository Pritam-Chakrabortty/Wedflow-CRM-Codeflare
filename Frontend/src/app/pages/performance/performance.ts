import { Component } from '@angular/core';

interface StaffPerformance {
  name: string;
  shortName: string;
  role: string;
  done: number;
  total: number;
  hours: number;
  rating: number;
}

@Component({
  selector: 'app-performance',
  standalone: true,
  templateUrl: './performance.html',
  styleUrl: './performance.scss',
})
export class Performance {
  readonly taskTicks = [25, 20, 15, 10, 5, 0];
  readonly hourTicks = [180, 160, 140, 120, 100, 80, 60, 40, 20, 0];

  readonly staff: StaffPerformance[] = [
    {
      name: 'Omar Farouk',
      shortName: 'Omar',
      role: 'Videographer',
      done: 17,
      total: 18,
      hours: 172,
      rating: 4.8,
    },
    {
      name: 'Maya Chen',
      shortName: 'Maya',
      role: 'Photographer',
      done: 14,
      total: 17,
      hours: 158,
      rating: 4.6,
    },
    {
      name: 'Ava Rose',
      shortName: 'Ava',
      role: 'Admin',
      done: 22,
      total: 24,
      hours: 168,
      rating: 4.9,
    },
    {
      name: 'Lina Nasser',
      shortName: 'Lina',
      role: 'Production Lead',
      done: 15,
      total: 19,
      hours: 161,
      rating: 4.4,
    },
    {
      name: 'Karim Haddad',
      shortName: 'Karim',
      role: 'Rental Coordinator',
      done: 11,
      total: 14,
      hours: 139,
      rating: 4.1,
    },
    {
      name: 'Rania Khoury',
      shortName: 'Rania',
      role: 'Sales Executive',
      done: 19,
      total: 21,
      hours: 152,
      rating: 4.5,
    },
    {
      name: 'Sofia Marino',
      shortName: 'Sofia',
      role: 'Designer',
      done: 9,
      total: 13,
      hours: 121,
      rating: 3.9,
    },
  ];

  completionPct(s: StaffPerformance): number {
    return Math.round((s.done / s.total) * 100);
  }
}
