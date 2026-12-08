import { TestBed } from '@angular/core/testing';
import { CardMediaComponent } from './card-media.component';

describe('Shared card image fallback', () => {
  it('falls back for broken images and retries when a different image is supplied', () => {
    const fixture = TestBed.createComponent(CardMediaComponent);
    fixture.componentRef.setInput('src', '/first.jpg');
    fixture.componentRef.setInput('alt', 'Lost backpack');
    fixture.detectChanges();
    const image: HTMLImageElement = fixture.nativeElement.querySelector('img');
    expect(image.alt).toBe('Lost backpack');
    image.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    expect(fixture.nativeElement.querySelector('.image-fallback')).toBeTruthy();
    fixture.componentRef.setInput('src', '/replacement.jpg');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('img').getAttribute('src')).toBe('/replacement.jpg');
  });
});
