import { Component, input, output, signal } from '@angular/core';
import { IconComponent } from '../../shared/components/icon.component';
import { RequiredDocument } from '../../core/models/checklist.model';
import { DownloadFileDirective } from '../../shared/directives/download-file.directive';
@Component({
  selector: 'app-document-item',
  imports: [DownloadFileDirective, IconComponent],
  host: { class: 'block' },
  template: `
    <article class="rounded-[14px] border border-border bg-surface p-4">
      <div class="flex items-start gap-3">
        <input
          type="checkbox"
          class="mt-1 size-5 shrink-0 cursor-pointer accent-primary"
          [id]="'doc-' + document().id"
          [checked]="checked()"
          (change)="toggled.emit(document().id)"
        />

        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2">
            <label
              class="cursor-pointer text-base font-semibold"
              [for]="'doc-' + document().id"
              [class]="checked() ? 'text-muted line-through' : 'text-primary'"
            >
              {{ document().name }}
            </label>
            <span
              class="rounded-full px-2 py-0.5 text-xs font-medium"
              [class]="document().required ? 'bg-info/10 text-info' : 'bg-border text-muted'"
            >
              {{ document().required ? 'Required' : 'Optional' }}
            </span>
          </div>

          <p class="mt-1 text-sm text-muted">{{ document().description }}</p>

          <div class="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              class="rounded-lg border border-border bg-surface px-3 py-1.5 text-sm font-medium text-primary transition hover:bg-background focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              [attr.aria-expanded]="showInstructions()"
              (click)="showInstructions.set(!showInstructions())"
            >
              {{ showInstructions() ? 'Hide instructions' : 'View instructions' }}
            </button>

            @if (document().template; as template) {
              <button
                type="button"
                class="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-primary transition hover:bg-accent/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                [appDownloadFile]="template.fileName"
                [fileContent]="template.content"
              >
                <app-icon name="Download" [size]="16" />
                Download template
              </button>
            }
          </div>

          @if (showInstructions()) {
            <p class="mt-3 rounded-lg bg-background p-3 text-sm leading-relaxed">
              {{ document().instructions }}
            </p>
          }
        </div>
      </div>
    </article>
  `,
})
export class DocumentItemComponent {
  readonly document = input.required<RequiredDocument>();
  readonly checked = input(false);
  readonly toggled = output<number>();

  protected readonly showInstructions = signal(false);
}
