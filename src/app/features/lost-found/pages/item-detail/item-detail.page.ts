import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LostFoundService } from '../../services/lost-found.service';
import { LostFoundItem } from '../../models/lost-found-item.model';
import { StatusBadgeComponent } from '../../../../shared/components/ui/status-badge/status-badge.component';
import { EmptyStateComponent } from '../../../../shared/components/ui/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../../shared/components/ui/loading-spinner/loading-spinner.component';
import { PageHeaderComponent } from '../../../../shared/components/ui/page-header/page-header.component';
import {
  LucideImage,
  LucideMapPin,
  LucideTag,
  LucideClock,
  LucideUserRound,
} from '@lucide/angular';

@Component({
  selector: 'app-item-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    StatusBadgeComponent,
    EmptyStateComponent,
    LoadingSpinnerComponent,
    PageHeaderComponent,
    LucideImage,
    LucideMapPin,
    LucideTag,
    LucideClock,
    LucideUserRound,
  ],
  styleUrl: './item-detail.page.css',
  templateUrl: './item-detail.page.html',
})
export class ItemDetailPage {
  imageFailed = false;
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(LostFoundService);

  item = signal<LostFoundItem | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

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
    this.service.getItem(id).subscribe({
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
