import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

@Component({
  selector: 'app-feature-disabled',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="fd-wrap">
      <div class="fd-card">
        <div class="fd-icon" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
            <rect width="18" height="11" x="3" y="11" rx="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>

        <h1>Feature Not Enabled</h1>
        <p class="fd-desc">
          @if (reason() === 'no-business') {
            All business categories are currently disabled for this company. Enable at least one business in
            <strong>Business &amp; Feature Management</strong> to access <strong>{{ featureName() }}</strong>.
          } @else {
            <strong>{{ featureName() }}</strong> is currently disabled in your workspace configuration. Enable it in
            <strong>Business &amp; Feature Management</strong> to regain access (all existing data is preserved).
          }
        </p>

        <div class="fd-actions">
          <a routerLink="/dashboard" class="fd-btn">Go to Dashboard</a>
          <a routerLink="/settings" class="fd-btn fd-btn--primary">Open Business &amp; Feature Management</a>
        </div>
      </div>
    </section>
  `,
  styles: `
    .fd-wrap {
      display: grid;
      place-items: center;
      min-height: 62vh;
      padding: 1.5rem;
    }

    .fd-card {
      max-width: 30rem;
      width: 100%;
      padding: 2rem;
      border-radius: 16px;
      background: #ffffff;
      border: 1px solid #e8e3d8;
      text-align: center;
      box-shadow: 0 6px 24px rgba(38, 40, 43, 0.06);
    }

    .fd-icon {
      width: 52px;
      height: 52px;
      margin: 0 auto 1rem;
      border-radius: 14px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: #f6efe1;
      color: #8a6d3b;
    }

    h1 {
      margin: 0 0 0.6rem;
      font-family: 'Fraunces', 'Newsreader', Georgia, serif;
      font-size: 1.5rem;
      font-weight: 600;
      color: #2b2d30;
    }

    .fd-desc {
      margin: 0 0 1.5rem;
      font-size: 0.9rem;
      line-height: 1.55;
      color: #6b6e72;
    }

    .fd-actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.65rem;
    }

    .fd-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0.55rem 1rem;
      border-radius: 10px;
      border: 1px solid #e8e3d8;
      background: #ffffff;
      color: #2b2d30;
      font-size: 0.84rem;
      font-weight: 600;
      text-decoration: none;
    }

    .fd-btn--primary {
      background: linear-gradient(135deg, #869971 0%, #6d7f5a 100%);
      border-color: #6d7f5a;
      color: #ffffff;
    }

    :host-context(html:not(.light)) .fd-card {
      background: #141311;
      border-color: #292622;
    }

    :host-context(html:not(.light)) h1 {
      color: #f5f2eb;
    }

    :host-context(html:not(.light)) .fd-desc {
      color: #a8a29e;
    }

    :host-context(html:not(.light)) .fd-btn:not(.fd-btn--primary) {
      background: #1c1a17;
      border-color: #292622;
      color: #f5f2eb;
    }
  `,
})
export class FeatureDisabled {
  private readonly route = inject(ActivatedRoute);
  private readonly params = toSignal(this.route.queryParamMap.pipe(map((p) => p)));

  featureName = computed(() => this.params()?.get('feature') || 'This feature');
  reason = computed(() => this.params()?.get('reason') || 'disabled');
}
