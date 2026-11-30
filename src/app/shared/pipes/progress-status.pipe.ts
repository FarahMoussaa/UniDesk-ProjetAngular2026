import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'progressStatus' })
export class ProgressStatusPipe implements PipeTransform {
  transform(percent: number): 'Not started' | 'In progress' | 'Ready to submit' {
    if (percent >= 100) return 'Ready to submit';
    if (percent > 0) return 'In progress';
    return 'Not started';
  }
}
