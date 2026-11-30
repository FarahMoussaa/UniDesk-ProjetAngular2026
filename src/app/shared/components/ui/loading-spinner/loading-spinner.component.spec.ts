import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { LoadingSpinnerComponent } from './loading-spinner.component';

describe('LoadingSpinnerComponent', () => {
  let fixture: ComponentFixture<LoadingSpinnerComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(LoadingSpinnerComponent);
  });

  it('renders nothing when not loading', () => {
    fixture.componentInstance.loading = false;
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.spinner')).toBeNull();
  });

  it('renders the spinner when loading', () => {
    fixture.componentInstance.loading = true;
    fixture.componentInstance.size = 32;
    fixture.detectChanges();
    const spinner = fixture.debugElement.query(By.css('.spinner'));
    expect(spinner).toBeTruthy();
    const svg = spinner?.query(By.css('svg'));
    expect(svg?.attributes['width']).toBe('32');
    expect(svg?.attributes['height']).toBe('32');
  });
});
