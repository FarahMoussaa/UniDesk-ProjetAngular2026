import { formatDate } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';
export const APP_DATE_FORMAT = 'dd/MM/yyyy';
@Pipe({ name: 'appDate' })
export class AppDatePipe implements PipeTransform {
  transform(value: string | number | Date | null | undefined): string {
    if (value === null || value === undefined || value === '') return '—';
    try {
      return formatDate(value, APP_DATE_FORMAT, 'en-US');
    } catch {
      return '—';
    }
  }
}
