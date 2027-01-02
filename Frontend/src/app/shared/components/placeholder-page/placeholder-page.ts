import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideConstruction } from '@lucide/angular';

export interface PlaceholderData {
  title: string;
  section: string;
}

@Component({
  selector: 'wf-placeholder-page',
  imports: [RouterLink, LucideConstruction],
  template: `
    <section class="wf-page">
      <header class="wf-page-header">
        <div>
          <p class="wf-page-subtitle">{{ data().section }}</p>
          <h1>{{ data().title }}</h1>
        </div>
      </header>

      <div class="wf-card wf-empty-state">
        <svg lucideConstruction [size]="40" aria-hidden="true" />
        <h2>This module is on the way</h2>
        <p>
          The <strong>{{ data().title }}</strong> module will be built in an upcoming phase.
          The navigation, layout and design system are already in place.
        </p>
        <a routerLink="/dashboard" class="wf-btn wf-btn--primary">Back to dashboard</a>
      </div>
    </section>
  `,
  styles: `
    .wf-empty-state {
      max-width: 560px;
      margin: 0 auto;
    }
    h2 { font-size: var(--wf-text-xl); }
    p { max-width: 46ch; margin-inline: auto; }
  `,
})
export class PlaceholderPage {
  private readonly route = inject(ActivatedRoute);

  protected readonly data = () => {
    const d = this.route.snapshot.data as Partial<PlaceholderData>;
    return {
      title: d['title'] ?? 'Module',
      section: d['section'] ?? 'WedFlow',
    };
  };
}
