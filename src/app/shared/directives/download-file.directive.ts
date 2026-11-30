import { DOCUMENT } from '@angular/common';
import { Directive, inject, input } from '@angular/core';

@Directive({
  selector: '[appDownloadFile]',
  host: { '(click)': 'download()' },
})
export class DownloadFileDirective {
  private readonly doc = inject(DOCUMENT);

  readonly fileName = input.required<string>({ alias: 'appDownloadFile' });
  readonly content = input.required<string>({ alias: 'fileContent' });

  download(): void {
    const blob = new Blob([this.content()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = this.doc.createElement('a');
    link.href = url;
    link.download = this.fileName();
    link.click();
    setTimeout(() => URL.revokeObjectURL(url));
  }
}
