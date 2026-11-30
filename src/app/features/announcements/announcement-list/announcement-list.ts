import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Announcement } from '../../../core/models/announcement.model';
import { AnnouncementService } from '../../../core/services/announcement.service';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';
import { LoadingSpinner } from '../../../shared/components/loading-spinner/loading-spinner';
import { PageHeader } from '../../../shared/components/page-header/page-header';
import { SearchBar } from '../../../shared/components/search-bar/search-bar';
import { AnnouncementCard } from '../announcement-card/announcement-card';

/**
 * Liste des annonces : recherche, filtre par catégorie / priorité, non lues.
 * Ici le filtrage se fait côté client avec computed() (les annonces sont déjà
 * chargées dans le service partagé).
 */
@Component({
  selector: 'app-announcement-list',
  imports: [FormsModule, PageHeader, SearchBar, AnnouncementCard, EmptyState, LoadingSpinner],
  templateUrl: './announcement-list.html',
})
export class AnnouncementList implements OnInit {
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

  ngOnInit(): void {
    this.reload();
  }

  reload(): void {
    this.loading.set(true);
    this.error.set(false);
    this.service.load().subscribe({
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
      this.service.markAsRead(announcement).subscribe();
    }
  }

  resetFilters(): void {
    this.category.set('');
    this.priority.set('');
    this.unreadOnly.set(false);
  }
}
