import { ToastService } from '../../../core/services/toast.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CardComponent } from '../../../shared/components/card/card.component';
import { InputDirective } from '../../../shared/directives/input.directive';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import {
  DestroyRef,
  Component,
  OnInit,
  computed,
  inject,
  signal,
  linkedSignal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Announcement } from '../../../core/models/announcement.model';
import { AnnouncementService } from '../../../core/services/announcement.service';
import { EmptyStateComponent } from '../../../shared/components/ui/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../shared/components/ui/loading-spinner/loading-spinner.component';
import { PageHeaderComponent } from '../../../shared/components/page-header.component';
import { SearchBarComponent } from '../../../shared/components/search-bar/search-bar';
import { AnnouncementCard } from '../announcement-card/announcement-card';

/**
 * Liste des annonces : recherche, filtre par catégorie / priorité, non lues.
 * Ici le filtrage se fait côté client avec computed() (les annonces sont déjà
 * chargées dans le service partagé).
 */
@Component({
  selector: 'app-announcement-list',
  imports: [
    PaginationComponent,
    FormsModule,
    PageHeaderComponent,
    SearchBarComponent,
    AnnouncementCard,
    EmptyStateComponent,
    LoadingSpinnerComponent,
    ButtonComponent,
    InputDirective,
    CardComponent,
  ],
  templateUrl: './announcement-list.html',
})
export class AnnouncementList implements OnInit {
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  readonly service = inject(AnnouncementService);

  readonly loading = signal(true);
  readonly error = signal(false);
  readonly expandedId = signal<number | null>(null);

  // Filtres
  readonly search = signal('');
  readonly category = signal('');
  readonly priority = signal('');
  readonly unreadOnly = signal(false);

  readonly categories = computed(() =>
    [...new Set(this.service.announcements().map((a) => a.category))].sort(),
  );

  readonly filtered = computed(() => {
    const text = this.search().toLowerCase();
    return this.service
      .announcements()
      .filter(
        (a) =>
          (!text ||
            a.title.toLowerCase().includes(text) ||
            a.summary.toLowerCase().includes(text)) &&
          (!this.category() || a.category === this.category()) &&
          (!this.priority() || a.priority === this.priority()) &&
          (!this.unreadOnly() || !a.isRead),
      )
      .sort((a, b) => Number(b.isPinned) - Number(a.isPinned)); // épinglées en premier
  });

  readonly pageSize = 5;
  readonly page = linkedSignal({
    source: () => [this.search(), this.category(), this.priority(), this.unreadOnly()],
    computation: () => 1,
  });
  readonly currentPage = computed(() =>
    Math.min(this.page(), Math.max(1, Math.ceil(this.filtered().length / this.pageSize))),
  );
  readonly pagedAnnouncements = computed(() =>
    this.filtered().slice(
      (this.currentPage() - 1) * this.pageSize,
      this.currentPage() * this.pageSize,
    ),
  );

  ngOnInit(): void {
    this.reload();
  }

  reload(): void {
    this.loading.set(true);
    this.error.set(false);
    this.service
      .load()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.loading.set(false),
        error: () => {
          this.error.set(true);
          this.loading.set(false);
        },
      });
  }

  /** Ouvre/ferme une annonce et la marque comme lue à la première lecture. */
  onToggle(announcement: Announcement): void {
    const opening = this.expandedId() !== announcement.id;
    this.expandedId.set(opening ? announcement.id : null);
    if (opening && !announcement.isRead) {
      this.service
        .markAsRead(announcement)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({ error: () => this.toast.error() });
    }
  }

  resetFilters(): void {
    this.search.set('');
    this.category.set('');
    this.priority.set('');
    this.unreadOnly.set(false);
  }
}
