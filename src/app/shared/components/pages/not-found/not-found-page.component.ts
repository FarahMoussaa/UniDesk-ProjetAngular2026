import { ButtonComponent } from '../../button/button.component';
import { Component } from '@angular/core';
import { PageHeaderComponent } from '../../page-header.component';
import { EmptyStateComponent } from '../../ui/empty-state/empty-state.component';

@Component({
  selector: 'app-not-found-page',
  standalone: true,
  imports: [PageHeaderComponent, EmptyStateComponent, ButtonComponent],
  styleUrl: './not-found-page.component.css',
  templateUrl: './not-found-page.component.html',
})
export class NotFoundPageComponent {}
