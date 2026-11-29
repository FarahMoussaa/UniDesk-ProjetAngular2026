import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { CurrentUserService } from '../../../../core/services/current-user.service';
import { LostFoundService } from '../../services/lost-found.service';
import { LostFoundItem } from '../../models/lost-found-item.model';
import { LostFoundCardComponent } from '../../components/lost-found-card/lost-found-card.component';
import { ConfirmDialogComponent } from '../../../../shared/components/ui/confirm-dialog/confirm-dialog.component';
@Component({
  selector: 'app-my-publications',
  imports: [RouterLink, LostFoundCardComponent, ConfirmDialogComponent],
  templateUrl: './my-publications.page.html',
})
export class MyPublicationsPage {
  private service = inject(LostFoundService);
  private users = inject(CurrentUserService);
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
      .pipe(switchMap((user) => this.service.getItems({ studentId: user.id, sort: 'date-desc' })))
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
    this.service.markAsRecovered(item.id).subscribe({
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
    this.service.delete(item.id).subscribe({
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
