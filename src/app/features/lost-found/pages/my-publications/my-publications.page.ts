import { ToastService } from '../../../../core/services/toast.service';
import { LoadingSpinnerComponent } from '../../../../shared/components/ui/loading-spinner/loading-spinner.component';
import { FeedbackMessageComponent } from '../../../../shared/components/feedback/feedback-message.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header.component';

import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { FormModalService } from '../../../../core/services/form-modal.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormLinkDirective } from '../../../../shared/directives/form-link.directive';
import { DestroyRef, Component, inject, signal, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { CurrentUserService } from '../../../../core/services/current-user.service';
import { LostFoundService } from '../../services/lost-found.service';
import { LostFoundItem } from '../../models/lost-found-item.model';
import { LostFoundCardComponent } from '../../components/lost-found-card/lost-found-card.component';
import { ConfirmDialogComponent } from '../../../../shared/components/ui/confirm-dialog/confirm-dialog.component';
@Component({
  selector: 'app-my-publications',
  imports: [
    FormLinkDirective,
    RouterLink,
    LostFoundCardComponent,
    ConfirmDialogComponent,
    ButtonComponent,
    PageHeaderComponent,
    FeedbackMessageComponent,
    LoadingSpinnerComponent,
  ],
  templateUrl: './my-publications.page.html',
})
export class MyPublicationsPage implements OnInit {
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  readonly modals = inject(FormModalService);
  constructor() {
    this.modals.saved$
      .pipe(takeUntilDestroyed())
      .subscribe({ next: () => this.load(), error: () => this.toast.error() });
  }
  private readonly service = inject(LostFoundService);
  private readonly users = inject(CurrentUserService);
  readonly router = inject(Router);
  readonly items = signal<LostFoundItem[]>([]);
  readonly loading = signal(false);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly pending = signal<LostFoundItem | null>(null);
  ngOnInit(): void {
    this.load();
  }
  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.users
      .getCurrentStudent()
      .pipe(
        switchMap((user) => this.service.getItems({ studentId: user.id, sort: 'date-desc' })),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (items) => {
          this.items.set(items);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Unable to load your publications.');
          this.loading.set(false);
        },
      });
  }
  recover(item: LostFoundItem): void {
    if (this.busy()) return;
    this.busy.set(true);
    this.service
      .markAsRecovered(item.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.load();
        },
        error: () => {
          this.busy.set(false);
          this.error.set('Unable to update publication.');
        },
      });
  }
  remove(): void {
    const item = this.pending();
    if (!item || this.busy()) return;
    this.pending.set(null);
    this.busy.set(true);
    this.service
      .delete(item.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.load();
        },
        error: () => {
          this.busy.set(false);
          this.error.set('Unable to delete publication.');
        },
      });
  }
}
