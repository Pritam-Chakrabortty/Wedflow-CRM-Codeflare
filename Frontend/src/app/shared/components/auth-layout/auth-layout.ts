import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { BUSINESS_CATEGORIES } from '../../../core/navigation/nav.config';

/**
 * Premium split-screen layout for authentication pages.
 * Left: brand panel. Right: projected form card.
 */
@Component({
  selector: 'wf-auth-layout',
  imports: [RouterLink, LucideDynamicIcon],
  template: `
    <div class="wf-auth">
      <aside class="wf-auth__brand">
        <a routerLink="/auth/login" class="wf-auth__logo">
          <span class="wf-auth__logo-mark" aria-hidden="true">W</span>
          <span>WedFlow</span>
        </a>

        <div class="wf-auth__pitch">
          <h1>One platform.<br />Every event business.</h1>
          <p>
            Planning, production, photography, rentals and venues —
            unified under a single, beautiful workspace.
          </p>
        </div>

        <ul class="wf-auth__categories" aria-label="Supported business types">
          @for (cat of categories; track cat.id) {
            <li [style.--cat-accent]="cat.accent">
              <span class="wf-auth__cat-icon">
                <svg [lucideIcon]="cat.icon" [size]="15" aria-hidden="true" />
              </span>
              {{ cat.shortLabel }}
            </li>
          }
        </ul>

        <blockquote class="wf-auth__quote">
          “WedFlow replaced four tools and gave our studio one calm dashboard.”
          <footer>— Amara &amp; Co. Wedding Studios</footer>
        </blockquote>
      </aside>

      <main class="wf-auth__main">
        <div class="wf-auth__card wf-card">
          <ng-content />
        </div>
        <p class="wf-auth__legal">
          © {{ year }} WedFlow. Crafted for event businesses.
        </p>
      </main>
    </div>
  `,
  styles: `
    .wf-auth {
      display: grid;
      grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
      min-height: 100vh;
      background: var(--wf-ivory);
    }

    .wf-auth__brand {
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: var(--wf-space-8);
      padding: var(--wf-space-10) var(--wf-space-12);
      background: var(--wf-charcoal);
      color: #e8e6e0;
      overflow: hidden;
    }

    .wf-auth__brand::after {
      content: '';
      position: absolute;
      inset: auto -20% -30% auto;
      width: 480px;
      height: 480px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(125, 143, 105, 0.22), transparent 65%);
      pointer-events: none;
    }

    .wf-auth__logo {
      display: inline-flex;
      align-items: center;
      gap: var(--wf-space-3);
      color: #fff;
      font-family: var(--wf-font-display);
      font-size: var(--wf-text-xl);
      font-weight: 600;
      width: fit-content;
    }

    .wf-auth__logo-mark {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 38px;
      height: 38px;
      border-radius: 11px;
      background: var(--wf-sage);
      font-size: 1.25rem;
    }

    .wf-auth__pitch h1 {
      font-size: clamp(2rem, 3.5vw, 3rem);
      line-height: 1.12;
      color: #fff;
      margin-bottom: var(--wf-space-4);
    }

    .wf-auth__pitch p {
      font-size: var(--wf-text-lg);
      color: #b9b6ad;
      max-width: 42ch;
    }

    .wf-auth__categories {
      list-style: none;
      display: flex;
      flex-wrap: wrap;
      gap: var(--wf-space-2);
      margin: 0;
      padding: 0;
    }

    .wf-auth__categories li {
      display: inline-flex;
      align-items: center;
      gap: var(--wf-space-2);
      padding: var(--wf-space-1) var(--wf-space-3) var(--wf-space-1) var(--wf-space-1);
      border-radius: var(--wf-radius-full);
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.05);
      font-size: var(--wf-text-xs);
      font-weight: 500;
    }

    .wf-auth__cat-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: var(--cat-accent);
      color: #fff;
    }

    .wf-auth__quote {
      margin: 0;
      padding-left: var(--wf-space-4);
      border-left: 3px solid var(--wf-champagne);
      font-family: var(--wf-font-display);
      font-size: var(--wf-text-lg);
      color: #d8d5cc;
      max-width: 38ch;

      footer {
        margin-top: var(--wf-space-2);
        font-family: var(--wf-font-sans);
        font-size: var(--wf-text-xs);
        color: var(--wf-charcoal-muted);
      }
    }

    .wf-auth__main {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--wf-space-4);
      padding: var(--wf-space-8) var(--wf-space-6);
    }

    .wf-auth__card {
      width: 100%;
      max-width: 440px;
      padding: var(--wf-space-8);
      background: var(--wf-surface-raised);
    }

    .wf-auth__legal {
      font-size: var(--wf-text-xs);
      color: var(--wf-ink-faint);
      margin: 0;
    }

    @media (max-width: 900px) {
      .wf-auth { grid-template-columns: 1fr; }
      .wf-auth__brand { display: none; }
      .wf-auth__card { padding: var(--wf-space-6); }
    }
  `,
})
export class AuthLayoutComponent {
  protected readonly categories = BUSINESS_CATEGORIES;
  protected readonly year = new Date().getFullYear();
}
