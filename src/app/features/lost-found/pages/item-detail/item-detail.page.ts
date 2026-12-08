import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FeedbackMessageComponent } from '../../../../shared/components/feedback/feedback-message.component';
import { MetadataItemComponent } from '../../../../shared/components/metadata/metadata-item.component';
import { CardMediaComponent } from '../../../../shared/components/card/card-media.component';
import { CardBodyComponent } from '../../../../shared/components/card/card-body.component';
import { CardComponent } from '../../../../shared/components/card/card.component';
import { StatusTonePipe } from '../../../../shared/pipes/status-tone.pipe';
import { ButtonComponent } from '../../../../shared/components/button/button.component';

import { AppDatePipe } from '../../../../shared/pipes/app-date.pipe';
import { DestroyRef, Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LostFoundService } from '../../services/lost-found.service';
import { LostFoundItem } from '../../models/lost-found-item.model';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge.component';
import { EmptyStateComponent } from '../../../../shared/components/ui/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../../shared/components/ui/loading-spinner/loading-spinner.component';
import { PageHeaderComponent } from '../../../../shared/components/page-header.component';
@Component({
  selector: 'app-item-detail',
  standalone: true,
  imports: [
    AppDatePipe,
    CommonModule,
    RouterLink,
    StatusBadgeComponent,
    EmptyStateComponent,
    LoadingSpinnerComponent,
    PageHeaderComponent,
    ButtonComponent,
    StatusTonePipe,
    CardComponent,
    CardBodyComponent,
    CardMediaComponent,
    MetadataItemComponent,
    FeedbackMessageComponent,
  ],
  styleUrl: './item-detail.page.css',
  templateUrl: './item-detail.page.html',
})
export class ItemDetailPage implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(LostFoundService);

  readonly item = signal<LostFoundItem | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.router.navigate(['/lost-found']);
      return;
    }
    this.load(id);
  }

  load(id: string): void {
    this.loading.set(true);
    this.error.set(null);
    this.service
      .getItem(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (item) => {
          this.item.set(item);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Unable to load this publication.');
          this.loading.set(false);
        },
      });
  }

  goBack(): void {
    this.router.navigate(['/lost-found']);
  }
}
