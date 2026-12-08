import { TestBed } from '@angular/core/testing';
import { PaginationComponent } from './pagination.component';
describe('PaginationComponent', () => {
  it('emits page changes and disables boundary buttons', () => {
    const fixture = TestBed.createComponent(PaginationComponent);
    fixture.componentRef.setInput('total', 13);
    fixture.componentRef.setInput('pageSize', 6);
    fixture.detectChanges();
    const emit = vi.spyOn(fixture.componentInstance.pageChange, 'emit');
    const previous = fixture.nativeElement.querySelector(
      '[aria-label="Previous page"]',
    ) as HTMLButtonElement;
    const next = fixture.nativeElement.querySelector(
      '[aria-label="Next page"]',
    ) as HTMLButtonElement;
    expect(previous.disabled).toBe(true);
    next.click();
    expect(emit).toHaveBeenCalledWith(2);
    fixture.componentRef.setInput('page', 3);
    fixture.detectChanges();
    expect(next.disabled).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('13–13 of 13');
  });
  it('clamps the active page after the result count shrinks', () => {
    const fixture = TestBed.createComponent(PaginationComponent);
    fixture.componentRef.setInput('total', 2);
    fixture.componentRef.setInput('page', 4);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Page 1 of 1');
  });
});
