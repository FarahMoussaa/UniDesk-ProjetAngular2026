import { ButtonComponent } from '../../../shared/components/button/button.component';
import { CardComponent } from '../../../shared/components/card/card.component';

import { FormLinkDirective } from '../../../shared/directives/form-link.directive';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  host: { class: 'block h-full' },
  selector: 'app-quick-actions',
  imports: [RouterLink, FormLinkDirective, CardComponent, ButtonComponent],
  template: `<section appCard class="ud-panel" padding="md">
    <h2 class="ud-heading">Quick actions</h2>
    <div class="flex flex-wrap gap-3">
      <a appButton variant="primary" routerLink="/services">Browse services</a
      ><a appButton variant="primary" routerLink="/campus-life">Campus events</a
      ><a appButton variant="secondary" appFormLink="/lost-found/new">New publication</a
      ><a appButton variant="primary" routerLink="/requests">My requests</a>
    </div>
  </section>`,
})
export class QuickActionsComponent {}
