import { CardComponent } from '../../shared/components/card/card.component';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { FormLinkDirective } from '../../shared/directives/form-link.directive';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Procedure } from '../../core/models/service.model';
import { EmptyStateComponent } from '../../shared/components/ui/empty-state/empty-state.component';

@Component({
  selector: 'app-procedure-list',
  imports: [FormLinkDirective, RouterLink, EmptyStateComponent, ButtonComponent, CardComponent],
  templateUrl: './procedure-list.component.html',
})
export class ProcedureListComponent {
  readonly procedures = input.required<Procedure[]>();
}
