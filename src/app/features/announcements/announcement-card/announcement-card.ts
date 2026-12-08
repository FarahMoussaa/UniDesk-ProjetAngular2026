import { StatusBadgeComponent } from '../../../shared/components/status-badge.component';
import { StatusTonePipe } from '../../../shared/pipes/status-tone.pipe';
import { CardComponent } from '../../../shared/components/card/card.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { IconComponent } from '../../../shared/components/icon.component';
import { NgClass, UpperCasePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Announcement, AnnouncementPriority } from '../../../core/models/announcement.model';
import { AppDatePipe } from '../../../shared/pipes/app-date.pipe';

/** Carte d'une annonce (enfant de AnnouncementList). */
@Component({
  selector: 'app-announcement-card',
  imports: [
    UpperCasePipe,
    NgClass,
    AppDatePipe,
    IconComponent,
    ButtonComponent,
    CardComponent,
    StatusTonePipe,
    StatusBadgeComponent,
  ],
  templateUrl: './announcement-card.html',
})
export class AnnouncementCard {
  @Input({ required: true }) announcement!: Announcement;
  @Input() expanded = false;
  @Output() toggle = new EventEmitter<Announcement>();

  readonly priorityLabels: Record<AnnouncementPriority, string> = {
    high: 'Important',
    medium: 'Normal',
    low: 'Info',
  };
}
