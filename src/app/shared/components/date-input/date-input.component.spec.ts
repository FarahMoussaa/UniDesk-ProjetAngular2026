import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { DateInputComponent } from './date-input.component';
@Component({
  imports: [DateInputComponent, ReactiveFormsModule],
  template: `<app-date-input [formControl]="date" />`,
})
class Host {
  date = new FormControl('2026-12-06', { nonNullable: true });
}
describe('DateInputComponent', () => {
  it('displays DD/MM/YYYY and stores ISO for the existing API', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input[type=text]') as HTMLInputElement;
    expect(input.value).toBe('06/12/2026');
    input.value = '09/02/2026';
    input.dispatchEvent(new Event('input'));
    expect(fixture.componentInstance.date.value).toBe('2026-02-09');
    expect(fixture.componentInstance.date.valid).toBe(true);
  });
  it('rejects impossible dates and incomplete input', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input[type=text]') as HTMLInputElement;
    for (const text of ['31/02/2026', '06/12']) {
      input.value = text;
      input.dispatchEvent(new Event('input'));
      expect(fixture.componentInstance.date.hasError('dateFormat')).toBe(true);
    }
    input.value = '';
    input.dispatchEvent(new Event('input'));
    expect(fixture.componentInstance.date.value).toBe('');
    expect(fixture.componentInstance.date.valid).toBe(true);
  });
  it('reflects model changes and disabled state', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    fixture.componentInstance.date.setValue('2024-02-29');
    fixture.componentInstance.date.disable();
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input[type=text]') as HTMLInputElement;
    expect(input.value).toBe('29/02/2024');
    expect(input.disabled).toBe(true);
  });
});
