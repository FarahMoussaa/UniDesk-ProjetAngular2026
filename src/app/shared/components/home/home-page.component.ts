import { AsyncPipe, CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { CurrentUserService } from '../../../core/services/current-user.service';
import { PageHeaderComponent } from '../ui/page-header/page-header.component';
import { StatisticsCardComponent } from '../ui/statistics-card/statistics-card.component';
import { StatusBadgeComponent } from '../ui/status-badge/status-badge.component';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [
    AsyncPipe,
    CommonModule,
    PageHeaderComponent,
    StatisticsCardComponent,
    StatusBadgeComponent,
  ],
  styleUrl: './home-page.component.css',
  templateUrl: './home-page.component.html',
})
export class HomePageComponent {
  readonly currentUser = inject(CurrentUserService);
  readonly student$ = this.currentUser.getCurrentStudent();
}
