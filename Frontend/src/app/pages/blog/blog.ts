import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Navbar } from '../../components/navbar/navbar';
import { Footer } from '../../components/footer/footer';
import { SeoService } from '../../services/seo.service';

export type BlogCategory = 'All' | 'Crew & Ops' | 'Client Experience' | 'Storage';

export interface BlogArticle {
  readonly id: string;
  readonly category: Exclude<BlogCategory, 'All'>;
  readonly readTime: string;
  readonly date: string;
  readonly title: string;
  readonly excerpt: string;
  readonly takeaways: readonly string[];
}

@Component({
  selector: 'app-blog',
  imports: [RouterModule, Navbar, Footer],
  templateUrl: './blog.html',
  styleUrl: './blog.scss',
})
export class Blog implements OnInit {
  private readonly seo = inject(SeoService);
  selectedCategory = signal<BlogCategory>('All');
  expandedId = signal<string | null>('whatsapp-to-crew-board');

  ngOnInit(): void {
    this.seo.updatePageSeo({
      title: 'Studio Journal & Wedding CRM Guides — WedFlow CRM Blog',
      description:
        'Practical guides on wedding crew assignment boards, percentage payment schedules, and Raw-to-Deep Archive footage workflows.',
      path: '/blog',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Blog', path: '/blog' },
      ],
      pageType: 'CollectionPage',
    });
  }

  readonly categories: readonly BlogCategory[] = [
    'All',
    'Crew & Ops',
    'Client Experience',
    'Storage',
  ];

  readonly articles: readonly BlogArticle[] = [
    {
      id: 'whatsapp-to-crew-board',
      category: 'Crew & Ops',
      readTime: '4 min read',
      date: 'November 2025',
      title: 'How to replace 10 wedding WhatsApp groups with one Crew Assignment Board',
      excerpt:
        'Peak wedding weekends fall apart when Mehendi, Sangeet, and Wedding roles sit inside buried chat threads. Here is a calm per-stage checklist.',
      takeaways: [
        'Track pending roles, % filled, and days-left badges before wedding week begins.',
        'Assign Photographers, Cinematographers, Drone Operators, and Editors per stage.',
        'Send automated pre-event crew details emails instead of forwarding phone numbers manually.',
      ],
    },
    {
      id: 'reusable-wedding-packages',
      category: 'Client Experience',
      readTime: '5 min read',
      date: 'October 2025',
      title: 'Structuring percentage payment schedules for multi-day destination weddings',
      excerpt:
        'Tie booking confirmation, pre-event installments, and final delivery conditions directly to reusable package templates.',
      takeaways: [
        'Define package duration, day-wise crew requirements, and deliverables once.',
        'Automate client reminders ahead of every milestone due date.',
        'Keep Booking ID, paid amount, and workflow stage visible in one ledger.',
      ],
    },
    {
      id: 'raw-to-deep-archive',
      category: 'Storage',
      readTime: '3 min read',
      date: 'September 2025',
      title: 'Raw ingest to Deep Archive: keeping 4K wedding footage traceable per booking',
      excerpt:
        'Stop guessing which external hard drive holds Sangeet raw clips versus color-graded wedding films by logging every upload per Booking ID.',
      takeaways: [
        'Separate Raw and Edited uploads across Photo and Video deliverables.',
        'Monitor total studio storage allocation before peak season hits.',
        'Move delivered weddings into Deep Archive and restore cleanly on request.',
      ],
    },
  ];

  readonly filteredArticles = computed(() => {
    const category = this.selectedCategory();
    if (category === 'All') {
      return this.articles;
    }
    return this.articles.filter((article) => article.category === category);
  });

  selectCategory(category: BlogCategory): void {
    this.selectedCategory.set(category);
  }

  toggleArticle(id: string): void {
    this.expandedId.update((current) => (current === id ? null : id));
  }
}
