import { TestBed } from '@angular/core/testing';
import { ProfileEditFormComponent } from './profile-edit-form.component';
describe('ProfileEditFormComponent', () => {
  it('validates identity and email before emitting permitted fields', () => {
    const component = TestBed.createComponent(ProfileEditFormComponent).componentInstance;
    const emit = vi.spyOn(component.saved, 'emit');
    component.submit();
    expect(emit).not.toHaveBeenCalled();
    component.form.patchValue({ firstName: 'Amine', lastName: 'Student', email: 'bad' });
    expect(component.form.invalid).toBe(true);
    component.form.patchValue({ email: 'student@example.com' });
    component.submit();
    expect(emit).toHaveBeenCalled();
    expect(emit.mock.calls[0][0]).not.toHaveProperty('studentId');
  });
});
