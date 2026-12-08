import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icon.component';
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-feedback',
  imports: [ButtonComponent, IconComponent],
  host: { class: 'block' },
  template: `<div
    class="feedback"
    [attr.data-tone]="tone()"
    [attr.role]="tone() === 'error' ? 'alert' : 'status'"
  >
    <app-icon
      [name]="tone() === 'error' ? 'CircleAlert' : tone() === 'success' ? 'CircleCheck' : 'Info'"
      [size]="20"
    />
    <div class="flex-1 min-w-0">
      @if (title()) {
        <strong class="block mb-1">{{ title() }}</strong>
      }
      @if (message()) {
        <p>{{ message() }}</p>
      }
      <ng-content />
    </div>
    @if (retryLabel()) {
      <button appButton variant="secondary" size="sm" (click)="retry.emit()">
        {{ retryLabel() }}
      </button>
    }
  </div>`,
  styles: [
    `
      @layer components {
        .feedback {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 16px;
          border: 1px solid var(--color-border);
          border-radius: 12px;
          font-size: 14px;
          line-height: 1.6;
          background: var(--color-surface);
        }
        .feedback[data-tone='error'] {
          border-color: color-mix(in srgb, var(--color-error) 25%, transparent);
          color: var(--color-error);
        }
        .feedback[data-tone='success'] {
          border-color: color-mix(in srgb, var(--color-success) 25%, transparent);
          color: var(--color-success);
        }
        .feedback[data-tone='info'] {
          color: var(--color-primary);
        }
        .feedback[data-tone='warning'] {
          color: var(--color-warning);
        }
      }
    `,
  ],
})
export class FeedbackMessageComponent {
  readonly tone = input<'error' | 'success' | 'info' | 'warning'>('error');
  readonly title = input('');
  readonly message = input('');
  readonly retryLabel = input('');
  readonly retry = output<void>();
}
