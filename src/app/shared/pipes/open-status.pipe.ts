import { Pipe, PipeTransform } from '@angular/core';
import { OpeningHours } from '../../core/models/service.model';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

@Pipe({ name: 'openStatus' })
export class OpenStatusPipe implements PipeTransform {
  transform(hours: OpeningHours[], now: Date = new Date()): 'Open now' | 'Closed' {
    const today = (now.getDay() + 6) % 7; // JS: Sunday = 0, we want Monday = 0
    const minutes = now.getHours() * 60 + now.getMinutes();
    const isOpen = hours.some(
      (h) => this.coversDay(h.day, today) && this.coversTime(h.hours, minutes),
    );
    return isOpen ? 'Open now' : 'Closed';
  }

  private coversDay(label: string, today: number): boolean {
    const [from, to = from] = label.split('-').map((d) => DAYS.indexOf(d.trim()));
    if (from < 0 || to < 0) return false;
    return from <= to ? today >= from && today <= to : today >= from || today <= to;
  }

  private coversTime(range: string, minutes: number): boolean {
    const [start, end] = range.split('-').map((t) => this.toMinutes(t.trim()));
    return minutes >= start && minutes < end;
  }

  private toMinutes(time: string): number {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
  }
}
