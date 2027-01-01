import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { WorkspaceConfigService } from '../../services/workspace-config.service';

const WORKSPACE_FEATURE_TITLES: Record<string, string> = {
  'shoot-management': 'Shoot Management',
  packages: 'Packages',
  'crew-assignment': 'Crew Assignment',
  'photo-selection': 'Photo Selection',
  'editing-workflow': 'Editing Workflow',
  'album-design': 'Album Design',
  'quality-control': 'Quality Control',
  'client-gallery': 'Client Gallery',
  'media-storage': 'Media Storage',
  'archive-management': 'Archive Management',
  analytics: 'Analytics',
  'gear-management': 'Gear Management',
};

@Component({
  selector: 'app-coming-soon',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="page-head">
      <p class="eyebrow">{{ sectionLabel() }}</p>
      <h1>{{ pageTitle() }}</h1>
    </header>

    <section class="placeholder-card" aria-label="Module coming soon">
      <div class="icon-wrap" aria-hidden="true">
        <svg
          width="42"
          height="42"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <rect x="2" y="6" width="20" height="8" rx="1" />
          <path d="M17 14v7" />
          <path d="M7 14v7" />
          <path d="M17 3v3" />
          <path d="M7 3v3" />
          <path d="M10 14 2.3 6.3" />
          <path d="m14 6 7.7 7.7" />
          <path d="m8 6 8 8" />
        </svg>
      </div>

      <h2>This module is on the way</h2>
      <p class="desc">
        The <strong>{{ pageTitle() }}</strong> module will be built in an upcoming phase.
        The navigation, layout and design system are already in place.
      </p>

      <a routerLink="/dashboard" class="back-btn">Back to dashboard</a>
    </section>
  `,
  styles: `
    :host {
      --bg: #faf7f1;
      --surface: #ffffff;
      --ink: #2b2d30;
      --soft: #6b6e72;
      --line: #e8e3d8;
      --sage: #7d8f69;
      --sage-dark: #6b7d59;
      display: block;
      min-height: 100%;
      padding: 0.25rem 0.25rem 2.5rem;
      color: var(--ink);
      font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
    }

    .page-head {
      margin-bottom: 1.5rem;
    }

    .eyebrow {
      margin: 0 0 0.25rem;
      font-size: 0.84rem;
      font-weight: 500;
      color: var(--soft);
    }

    h1,
    h2 {
      color: var(--ink);
      background: none;
      -webkit-text-fill-color: currentColor;
      font-family: 'Fraunces', 'Newsreader', Georgia, serif;
      margin: 0;
    }

    h1 {
      font-size: clamp(1.55rem, 2.4vw, 1.95rem);
      font-weight: 600;
    }

    .placeholder-card {
      width: min(560px, 100%);
      margin: 0 auto;
      padding: 3rem 2rem;
      text-align: center;
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: 16px;
      box-shadow: 0 1px 2px rgba(38, 40, 43, 0.04);
    }

    .icon-wrap {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 1rem;
      color: #8f9399;
    }

    h2 {
      font-size: clamp(1.25rem, 2vw, 1.5rem);
      font-weight: 600;
      margin-bottom: 0.7rem;
    }

    .desc {
      max-width: 28rem;
      margin: 0 auto 1.65rem;
      font-size: 0.9rem;
      line-height: 1.55;
      color: var(--soft);

      strong {
        color: var(--ink);
        font-weight: 600;
      }
    }

    .back-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 40px;
      padding: 0.55rem 1.35rem;
      border-radius: 10px;
      background: linear-gradient(135deg, #869971 0%, #6d7f5a 100%);
      color: #fff;
      font-size: 0.85rem;
      font-weight: 600;
      text-decoration: none;
      transition: transform 0.14s ease, filter 0.14s ease;

      &:hover {
        filter: brightness(0.96);
        transform: translateY(-1px);
      }
    }

    :host-context(html:not(.light)) {
      --bg: #121210;
      --surface: #1b1b18;
      --ink: #f3f0e8;
      --soft: #a6a298;
      --line: #2d2c27;

      .icon-wrap {
        color: #7c7a72;
      }
    }

    @media (max-width: 640px) {
      .placeholder-card {
        padding: 2.25rem 1.25rem;
      }
    }
  `,
})
export class ComingSoon {
  private readonly route = inject(ActivatedRoute);
  private readonly workspaceConfig = inject(WorkspaceConfigService);

  private readonly routeData = toSignal(this.route.data, {
    initialValue: this.route.snapshot.data,
  });

  private readonly paramMap = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });

  readonly sectionLabel = computed(() => {
    const explicit = this.routeData()['section'] as string | undefined;
    if (explicit) return explicit;
    return this.workspaceConfig.activeBusinessLabel() || 'Business Workspace';
  });

  readonly pageTitle = computed(() => {
    const explicit = this.routeData()['title'] as string | undefined;
    if (explicit) return explicit;

    const featureKey = this.paramMap().get('feature');
    if (featureKey) {
      const fromActive = this.workspaceConfig
        .activeBusinessFeatures()
        .find((f) => f.key === featureKey);
      if (fromActive) return fromActive.name;
      return WORKSPACE_FEATURE_TITLES[featureKey] ?? featureKey;
    }

    return 'Module';
  });
}
