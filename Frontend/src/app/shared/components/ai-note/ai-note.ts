import { Component, input } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

/**
 * Simulated-AI insight panel. Clearly labelled — no real AI backend.
 * `loading` shows a shimmer while "generating".
 */
@Component({
  selector: 'wf-ai-note',
  imports: [LucideDynamicIcon],
  template: `
    <div class="wf-ai" [class.wf-ai--loading]="loading()">
      <div class="wf-ai__head">
        <span class="wf-ai__badge">
          <svg lucideIcon="sparkles" [size]="12" aria-hidden="true" />
          WedFlow AI · simulated
        </span>
        @if (loading()) {
          <span class="wf-ai__thinking">Analysing…</span>
        }
      </div>
      <div class="wf-ai__body">
        @if (loading()) {
          <div class="wf-ai__skeleton"></div>
          <div class="wf-ai__skeleton wf-ai__skeleton--short"></div>
        } @else {
          <p>{{ text() }}</p>
        }
      </div>
    </div>
  `,
  styles: `
    .wf-ai {
      border: 1px solid #e5ddc8;
      border-left: 3px solid var(--wf-champagne);
      border-radius: var(--wf-radius-md);
      background: linear-gradient(135deg, #fdfaf3 0%, #faf6ec 100%);
      padding: var(--wf-space-3) var(--wf-space-4);
    }

    .wf-ai__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--wf-space-3);
      margin-bottom: var(--wf-space-2);
    }

    .wf-ai__badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: var(--wf-text-xs);
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: var(--wf-champagne-deep);
    }

    .wf-ai__thinking {
      font-size: var(--wf-text-xs);
      color: var(--wf-ink-faint);
      animation: wf-ai-pulse 1.2s ease-in-out infinite;
    }

    .wf-ai__body p {
      margin: 0;
      font-size: var(--wf-text-sm);
      line-height: 1.55;
      color: var(--wf-ink);
    }

    .wf-ai__skeleton {
      height: 12px;
      border-radius: 6px;
      margin-bottom: 8px;
      background: linear-gradient(90deg, #efe8d6 25%, #e3dac2 50%, #efe8d6 75%);
      background-size: 200% 100%;
      animation: wf-ai-shimmer 1.3s infinite;
    }

    .wf-ai__skeleton--short { width: 55%; margin-bottom: 0; }

    @keyframes wf-ai-shimmer { to { background-position: -200% 0; } }
    @keyframes wf-ai-pulse { 50% { opacity: 0.4; } }
  `,
})
export class AiNoteComponent {
  readonly text = input.required<string>();
  readonly loading = input(false);
}
