# Shared UI reuse

Feature components own data loading, business rules and navigation. Shared UI owns presentation, interaction and accessibility. Extend the existing component with a typed input or content projection before introducing another visual implementation.

## Canonical components

All paths below are relative to `src/app/shared`.

| Need                     | Implementation                                                  | Customization                                                                     |
| ------------------------ | --------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Buttons and action links | `components/button/button.component.ts`                         | `variant`, `size`, `icon`, `loading`, `disabled`, `layout`                        |
| Selected filters/tabs    | `components/filter-chip/filter-chip.component.ts`               | `selected`, projected label/count                                                 |
| Card surface             | `components/card/card.component.ts`                             | `variant`, `appearance`, `padding`, `layout`, `fill`, `scrollable`, `interactive` |
| Card composition         | `components/card/card-{header,body,actions,media}.component.ts` | Projected feature content, media fallback, footer alignment                       |
| Favorites                | `components/favorite-button/favorite-button.component.ts`       | `active`, `icon`, `disabled`, `toggled`                                           |
| Form field               | `components/form-field/form-field.component.ts`                 | `label`, `control`, `hint`, `errorMessages`, `fieldId`                            |
| Native control           | `directives/input.directive.ts`                                 | Preserves native forms APIs; inherits field accessibility metadata                |
| Date control             | `components/date-input/date-input.component.ts`                 | Reactive/template forms, DD/MM/YYYY display, ISO value                            |
| Search                   | `components/search-bar/search-bar.ts`                           | `value`, `placeholder`, `inputId`, `debounce`, `searchChange`                     |
| Status/category badge    | `components/status-badge.component.ts`                          | `label`, semantic `tone`, optional `dot`                                          |
| Status color mapping     | `pipes/status-tone.pipe.ts`                                     | Shared mapping in `utils/status-tone.ts`                                          |
| Metadata row             | `components/metadata/metadata-item.component.ts`                | `icon`, `label`, `value`, `layout`, projected content                             |
| Statistics               | `components/ui/statistics-card/statistics-card.component.ts`    | `label`, `value`, `icon`, `tone`, `layout`, optional `progress`                   |
| Progress                 | `components/progress-bar.component.ts`                          | `value`, `label`, `valueText`, `showLabel`, `tone`                                |
| Page header              | `components/page-header.component.ts`                           | `title`, `description`, `eyebrow`, `variant`, projected actions                   |
| Feedback                 | `components/feedback/feedback-message.component.ts`             | `tone`, `title`, `message`, optional retry and projected actions                  |
| Loading                  | `components/ui/loading-spinner/loading-spinner.component.ts`    | Spinner or skeleton `variant`, `label`, `count`                                   |
| Empty/error state        | `components/ui/empty-state/empty-state.component.ts`            | `variant`, `icon`, `title`, `message`, projected actions                          |
| Dialogs                  | `components/modal-dialog/modal-dialog.component.ts`             | `title`, `size`, `busy`, `closed`                                                 |
| Confirmation             | `components/ui/confirm-dialog/confirm-dialog.component.ts`      | Uses ModalDialog and Button; `open`, `busy`, `confirmed`, `cancelled`             |
| Pagination               | `components/pagination/pagination.component.ts`                 | `total`, `page`, `pageSize`, `pageChange`                                         |
| Icons                    | `components/icon.component.ts`                                  | The single Lucide registry; `name`, `size`, `filled`                              |

ServiceCard, EventCard, LostFoundCard and AnnouncementCard remain domain components. They compose shared UI and expose domain inputs/outputs rather than passing every domain model into one oversized generic card.

## Examples

```html
<article appCard variant="media" layout="column" [fill]="true">
  <app-card-media [src]="item.imageUrl" [alt]="item.title" />
  <div appCardBody>
    <app-status-badge [label]="item.status" [tone]="item.status | statusTone" />
    <h3>{{ item.title }}</h3>
    <app-metadata-item icon="MapPin" [value]="item.location" />
  </div>
  <footer appCardActions>
    <button appButton variant="secondary" (click)="edit.emit(item.id)">Edit</button>
    <button appButton variant="danger" [disabled]="busy" (click)="remove.emit(item)">Delete</button>
  </footer>
</article>
```

```html
<app-form-field label="Email" fieldId="contact-email" [control]="form.controls.email">
  <input appInput type="email" formControlName="email" />
</app-form-field>
<button appButton type="submit" [loading]="saving()">Save</button>
```

Buttons default to `type="button"`; form submissions must explicitly use `type="submit"`. Loading/disabled action links suppress navigation and click handlers. FormField connects labels, hints and errors to projected controls and subscribes to control events; validators remain in the feature form. DateInput's hidden native calendar is an internal implementation detail and does not receive the visible field ID.

The shared icon accepts existing PascalCase names and kebab-case names, normalizes numeric suffixes and uses a registered fallback for unknown names. Features do not register icons or import Lucide directly.

## Enforcement and validation

Run `npm run check:ui` before merging. It inspects inline and external Angular component templates in every feature module and rejects native buttons/controls without the shared primitive, legacy card surfaces, direct icon implementations and shared-to-feature dependencies. It is a static guard; the Angular build validates input types and actual standalone imports, and the tests validate behavior.

```sh
npm run check:ui
npm run build
npm test -- --watch=false
npm run check:integration
```

Do not copy shared CSS into feature stylesheets. Keep feature CSS for layout and domain content. Add a variant/input to the existing shared component when several features need the same new appearance. Avoid wrapper components that only re-export another implementation; import the canonical file directly.
