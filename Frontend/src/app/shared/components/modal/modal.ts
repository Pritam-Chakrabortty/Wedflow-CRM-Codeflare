import { Component, ElementRef, effect, input, output, viewChild } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

/**
 * Reusable modal dialog. Content is projected into the body;
 * any child marked with the `modal-footer` attribute is styled
 * as a sticky action bar (see global styles).
 * Closes on backdrop click, ESC, or the × button.
 */
@Component({
  selector: 'wf-modal',
  imports: [LucideDynamicIcon],
  template: `
    @if (open()) {
      <div class="wf-modal-backdrop" (click)="onBackdrop($event)" role="presentation">
        <div
          class="wf-modal wf-card"
          role="dialog"
          aria-modal="true"
          tabindex="-1"
          [attr.aria-label]="title()"
          #dialog
        >
          <header class="wf-modal__head">
            <h2>{{ title() }}</h2>
            <button type="button" class="wf-modal__close" (click)="closed.emit()" aria-label="Close dialog">
              <svg lucideIcon="x" [size]="18" aria-hidden="true" />
            </button>
          </header>
          <div class="wf-modal__body">
            <ng-content />
          </div>
        </div>
      </div>
    }
  `,
  styles: `
    .wf-modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(38, 40, 43, 0.45);
      backdrop-filter: blur(2px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--wf-space-4);
      z-index: 100;
      animation: wf-fade 0.15s ease;
    }

    .wf-modal {
      width: 100%;
      max-width: 560px;
      max-height: 88vh;
      display: flex;
      flex-direction: column;
      animation: wf-pop 0.18s ease;
      box-shadow: var(--wf-shadow-lg);
    }

    .wf-modal__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--wf-space-4) var(--wf-space-5);
      border-bottom: 1px solid var(--wf-line);
      flex-shrink: 0;

      h2 { font-size: var(--wf-text-lg); margin: 0; }
    }

    .wf-modal__close {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border: none;
      border-radius: var(--wf-radius-sm);
      background: transparent;
      color: var(--wf-ink-muted);
      cursor: pointer;

      &:hover { background: var(--wf-ivory-deep); color: var(--wf-ink); }
    }

    .wf-modal__body {
      padding: var(--wf-space-5);
      overflow-y: auto;
      flex: 1;
    }

    @keyframes wf-fade { from { opacity: 0; } }
    @keyframes wf-pop { from { opacity: 0; transform: translateY(8px) scale(0.98); } }

    @media (max-width: 560px) {
      .wf-modal { max-height: 92vh; }
    }
  `,
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class ModalComponent {
  readonly open = input(false);
  readonly title = input('Dialog');
  readonly closed = output<void>();

  private readonly dialogRef = viewChild<ElementRef<HTMLElement>>('dialog');

  constructor() {
    effect(() => {
      if (this.open()) {
        // Move focus into the dialog for keyboard accessibility.
        setTimeout(() => this.dialogRef()?.nativeElement?.focus());
      }
    });
  }

  protected onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.closed.emit();
  }

  protected onEscape(): void {
    if (this.open()) this.closed.emit();
  }
}
