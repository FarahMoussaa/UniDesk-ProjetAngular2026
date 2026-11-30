import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { HighlightRecentDirective } from './highlight-recent.directive';

@Component({
  standalone: true,
  imports: [HighlightRecentDirective],
  template: `<div appHighlightRecent [appHighlightRecent]="date"></div>`,
})
class TestHostComponent {
  date: string | null = null;
}

describe('HighlightRecentDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(TestHostComponent);
  });

  it('highlights items published within the last 48 hours', () => {
    const recent = new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString();
    fixture.componentInstance.date = recent;
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement.querySelector('div')!;
    expect(el.classList).toContain('highlight-recent');
  });

  it('does not highlight items older than 48 hours', () => {
    const old = new Date(Date.now() - 100 * 60 * 60 * 1000).toISOString();
    fixture.componentInstance.date = old;
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement.querySelector('div')!;
    expect(el.classList).not.toContain('highlight-recent');
  });

  it('removes highlight when input becomes null', () => {
    const recent = new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString();
    fixture.componentInstance.date = recent;
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement.querySelector('div')!;
    expect(el.classList).toContain('highlight-recent');

    const directiveEl = fixture.debugElement.query(By.directive(HighlightRecentDirective));
    const directive = directiveEl!.injector.get(HighlightRecentDirective);
    directive.appHighlightRecent = null;
    fixture.detectChanges();
    expect(el.classList).not.toContain('highlight-recent');
  });
});
