import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'wf-feature-disabled',
  imports: [RouterLink],
  template: `
    <div class="disabled-wrap">
      <div class="disabled-card">
        <div class="icon">🔒</div>
        <h1>Feature Not Enabled</h1>
        <p>
          This {{ reason === 'business' ? 'business workspace' : 'feature' }} is currently disabled
          for your company configuration. All existing data is safely preserved.
        </p>
        <div class="actions">
          <a routerLink="/dashboard" class="btn-primary">Go to Dashboard</a>
          <a routerLink="/settings/business-features" class="btn-secondary">
            Manage Businesses &amp; Features
          </a>
        </div>
      </div>
    </div>
  `,
  styles: `
    .disabled-wrap {
      display: grid;
      place-items: center;
      min-height: 60vh;
      padding: 24px;
    }
    .disabled-card {
      max-width: 460px;
      text-align: center;
      background: #fff;
      border: 1px solid #e5e7eb;
      border-radius: 16px;
      padding: 32px 24px;
    }
    .icon {
      font-size: 2.2rem;
      margin-bottom: 10px;
    }
    h1 {
      margin: 0 0 8px;
      font-size: 1.3rem;
    }
    p {
      margin: 0 0 20px;
      color: #6b7280;
      font-size: 0.9rem;
      line-height: 1.5;
    }
    .actions {
      display: flex;
      gap: 10px;
      justify-content: center;
      flex-wrap: wrap;
    }
    .btn-primary, .btn-secondary {
      padding: 8px 16px;
      border-radius: 8px;
      font-size: 0.85rem;
      font-weight: 600;
      text-decoration: none;
    }
    .btn-primary {
      background: #1f2421;
      color: #fff;
    }
    .btn-secondary {
      border: 1px solid #d1d5db;
      color: #1f2421;
      background: #fff;
    }
  `,
})
export class FeatureDisabledPage {
  private readonly route = inject(ActivatedRoute);
  protected readonly reason = this.route.snapshot.queryParamMap.get('reason') ?? 'feature';
}
