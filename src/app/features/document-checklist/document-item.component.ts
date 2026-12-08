import { CardComponent } from '../../shared/components/card/card.component';
import { InputDirective } from '../../shared/directives/input.directive';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { Component, input, output, signal } from '@angular/core';
import { IconComponent } from '../../shared/components/icon.component';
import { RequiredDocument } from '../../core/models/checklist.model';
import { DownloadFileDirective } from '../../shared/directives/download-file.directive';
@Component({
  selector: 'app-document-item',
  imports: [DownloadFileDirective, IconComponent, ButtonComponent, InputDirective, CardComponent],
  host: { class: 'block' },
  templateUrl: './document-item.component.html',
})
export class DocumentItemComponent {
  readonly document = input.required<RequiredDocument>();
  readonly checked = input(false);
  readonly toggled = output<number>();

  protected readonly showInstructions = signal(false);
}
