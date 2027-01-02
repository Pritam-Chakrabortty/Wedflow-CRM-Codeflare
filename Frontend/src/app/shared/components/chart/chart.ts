import {
  AfterViewInit,
  Component,
  ElementRef,
  ViewChild,
  effect,
  input,
  untracked,
} from '@angular/core';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  DoughnutController,
  Legend,
  LineController,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartConfiguration,
} from 'chart.js';

Chart.register(
  BarController,
  BarElement,
  CategoryScale,
  DoughnutController,
  Legend,
  LineController,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
);

/**
 * Thin Chart.js wrapper. Pass a ChartConfiguration; the component owns
 * the canvas lifecycle (create/destroy on config change).
 */
@Component({
  selector: 'wf-chart',
  template: `
    <div class="wf-chart" [style.height.px]="height()">
      <canvas #canvas role="img" [attr.aria-label]="ariaLabel()"></canvas>
    </div>
  `,
  styles: `
    .wf-chart { position: relative; width: 100%; }
    canvas { display: block; }
  `,
})
export class ChartComponent implements AfterViewInit {
  @ViewChild('canvas') private canvasRef!: ElementRef<HTMLCanvasElement>;

  readonly configuration = input.required<ChartConfiguration>();
  readonly height = input(260);
  readonly ariaLabel = input('Chart');

  private chart: Chart | null = null;
  private viewReady = false;

  constructor() {
    effect(() => {
      const config = this.configuration();
      untracked(() => this.render(config));
    });
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.render(this.configuration());
  }

  private render(config: ChartConfiguration): void {
    if (!this.viewReady || !this.canvasRef?.nativeElement) return;
    this.chart?.destroy();
    this.chart = new Chart(this.canvasRef.nativeElement, config);
  }
}
