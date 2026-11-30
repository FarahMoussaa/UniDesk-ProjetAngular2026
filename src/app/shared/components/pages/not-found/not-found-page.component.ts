import { Component } from '@angular/core';
import { PageHeaderComponent } from '../../ui/page-header/page-header.component';
import { EmptyStateComponent } from '../../ui/empty-state/empty-state.component';

@Component({
  selector: 'app-not-found-page',
  standalone: true,
  imports: [PageHeaderComponent, EmptyStateComponent],
  styleUrl: './not-found-page.component.css',
  templateUrl: './not-found-page.component.html',
})
export class NotFoundPageComponent {}
