import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CurrentUserService } from '../../../../core/services/current-user.service';
import { LostFoundService } from '../../services/lost-found.service';
import { ITEM_CATEGORIES, PublicationType, ItemCategory } from '../../models/lost-found-item.model';
import { notFutureDate } from '../../../../shared/validators/not-future-date';
@Component({
  selector: 'app-publication-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './publication-form.page.html',
})
export class PublicationFormPage {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(LostFoundService);
  private readonly users = inject(CurrentUserService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly categories = ITEM_CATEGORIES;
  readonly id = this.route.snapshot.paramMap.get('id');
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  private studentId = '';
  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]],
    description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
    type: ['lost' as PublicationType, Validators.required],
    category: ['other' as ItemCategory, Validators.required],
    location: ['', [Validators.required, Validators.maxLength(100)]],
    date: ['', [Validators.required, notFutureDate]],
    imageUrl: ['', Validators.pattern(/^(https?:\/\/[^\s]+|\/(?!\/)[^\s]+)$/i)],
    contactInfo: ['', Validators.maxLength(150)],
  });
  ngOnInit(): void {
    this.users.getCurrentStudent().subscribe({
      next: (user) => {
        this.studentId = user.id;
        if (this.id)
          this.service.getItem(this.id).subscribe({
            next: (item) => {
              if (item.studentId !== user.id) {
                this.error.set('You can only edit your own publications.');
                return;
              }
              this.form.patchValue({
                ...item,
                date: item.date.slice(0, 10),
                imageUrl: item.imageUrl || '',
                contactInfo: item.contactInfo || '',
              });
              this.loading.set(false);
            },
            error: () => this.error.set('Unable to load this publication.'),
          });
        else this.loading.set(false);
      },
      error: () => this.error.set('Unable to load your student profile. Please reload.'),
    });
  }
  save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving() || this.loading()) return;
    const value = this.form.getRawValue();
    if (!value.title.trim() || !value.description.trim() || !value.location.trim()) {
      this.error.set('Please enter meaningful text in all required fields.');
      return;
    }
    this.saving.set(true);
    this.error.set('');
    const input = {
      ...value,
      title: value.title.trim(),
      description: value.description.trim(),
      location: value.location.trim(),
      studentId: this.studentId,
    };
    const request = this.id ? this.service.update(this.id, input) : this.service.create(input);
    request.subscribe({
      next: () => void this.router.navigate(['/lost-found/mine']),
      error: () => {
        this.error.set('Unable to save. Please try again.');
        this.saving.set(false);
      },
    });
  }
}
