import { DatePipe, NgClass, UpperCasePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ChevronDown, LucideAngularModule, Pin, UserRound } from 'lucide-angular';
import { Announcement, AnnouncementPriority } from '../../../core/models/announcement.model';
import { TimeAgoPipe } from '../../../shared/pipes/time-ago.pipe';

/** Carte d'une annonce (enfant de AnnouncementList). */
@Component({
  selector: 'app-announcement-card',
  imports: [DatePipe, UpperCasePipe, NgClass, LucideAngularModule, TimeAgoPipe],
  template: `
    <article
      class="card card-interactive p-5"
      [ngClass]="{ 'border-l-4 border-l-navy': !announcement.isRead }"
    >
      <div class="flex flex-wrap items-center gap-2 text-xs">
        @if (announcement.isPinned) {
          <span class="inline-flex items-center gap-1 font-semibold text-navy">
            <lucide-icon [img]="icons.Pin" [size]="13" /> Pinned
          </span>
        }
        <span
          class="rounded-full px-2.5 py-0.5 font-semibold"
          [ngClass]="priorityStyles[announcement.priority]"
        >
          {{ priorityLabels[announcement.priority] | uppercase }}
        </span>
        <span class="rounded-full bg-page px-2.5 py-0.5 text-slate-blue">{{
          announcement.category
        }}</span>
        @if (!announcement.isRead) {
          <span class="h-2 w-2 rounded-full bg-fresh" aria-label="Unread"></span>
        }
        <span class="ml-auto text-slate-blue" [title]="announcement.publishedAt | date: 'medium'">
          {{ announcement.publishedAt | timeAgo }}
        </span>
      </div>

      <h3
        class="mt-3 text-base text-ink"
        [class.font-bold]="!announcement.isRead"
        [class.font-semibold]="announcement.isRead"
      >
        {{ announcement.title }}
      </h3>
      <p class="mt-1 text-sm text-slate-blue">{{ announcement.summary }}</p>

      @if (expanded) {
        <p class="mt-4 border-t border-line pt-4 text-sm leading-relaxed text-ink">
          {{ announcement.content }}
        </p>
      }

      <div class="mt-4 flex items-center justify-between">
        <span class="flex items-center gap-1 text-xs text-slate-blue">
          <lucide-icon [img]="icons.UserRound" [size]="13" /> {{ announcement.author }}
        </span>
        <button
          type="button"
          (click)="toggle.emit(announcement)"
          [attr.aria-expanded]="expanded"
          class="inline-flex items-center gap-1 text-sm font-medium text-navy hover:underline cursor-pointer"
        >
          {{ expanded ? 'Show less' : 'Read more' }}
          <lucide-icon
            [img]="icons.ChevronDown"
            [size]="16"
            class="transition"
            [class.rotate-180]="expanded"
          />
        </button>
      </div>
    </article>
  `,
})
export class AnnouncementCard {
  @Input({ required: true }) announcement!: Announcement;
  @Input() expanded = false;
  @Output() toggle = new EventEmitter<Announcement>();

  readonly icons = { ChevronDown, Pin, UserRound };

  readonly priorityLabels: Record<AnnouncementPriority, string> = {
    high: 'Important',
    medium: 'Normal',
    low: 'Info',
  };
  readonly priorityStyles: Record<AnnouncementPriority, string> = {
    high: 'bg-red-50 text-red-700',
    medium: 'bg-navy/10 text-navy',
    low: 'bg-fresh/15 text-[#5d7320]',
  };
}
