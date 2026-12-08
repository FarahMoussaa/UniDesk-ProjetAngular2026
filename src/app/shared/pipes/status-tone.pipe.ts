import { Pipe, PipeTransform } from '@angular/core';
import { StatusTone, statusTone } from '../utils/status-tone';
@Pipe({ name: 'statusTone' })
export class StatusTonePipe implements PipeTransform {
  transform(status: string): StatusTone {
    return statusTone(status);
  }
}
