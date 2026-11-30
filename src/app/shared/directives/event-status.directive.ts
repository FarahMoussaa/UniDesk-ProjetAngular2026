import { Directive, ElementRef, Input, OnChanges, Renderer2, inject } from '@angular/core';
import { CampusEvent, EventStatus, getEventStatus } from '../../core/models/event.model';

/** Classes Tailwind appliquées selon le statut (couleurs de la charte UniDesk). */
const STATUS_CLASSES: Record<EventStatus, string[]> = {
  upcoming: ['bg-fresh/15', 'text-[#5d7320]', 'border-fresh/40'],
  ongoing: ['bg-navy/10', 'text-navy', 'border-navy/30'],
  full: ['bg-amber-50', 'text-amber-700', 'border-amber-200'],
  past: ['bg-line', 'text-slate-blue', 'border-line'],
};
const ALL_CLASSES = Object.values(STATUS_CLASSES).flat();

/**
 * Directive d'attribut personnalisée : colore automatiquement un élément
 * en fonction du statut de l'événement.
 *
 *   <span [appEventStatus]="event">{{ event | eventStatus }}</span>
 *
 * - ElementRef  : référence vers l'élément HTML sur lequel la directive est posée.
 * - Renderer2   : API Angular sûre pour modifier le DOM (ajouter/retirer des classes).
 * - ngOnChanges : appelé à chaque changement de l'@Input, on recalcule les classes.
 */
@Directive({
  selector: '[appEventStatus]',
  host: {
    class: 'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
  },
})
export class EventStatusDirective implements OnChanges {
  @Input({ required: true }) appEventStatus!: CampusEvent;

  private readonly el = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);

  ngOnChanges(): void {
    const element = this.el.nativeElement;
    ALL_CLASSES.forEach((c) => this.renderer.removeClass(element, c));

    const status = getEventStatus(this.appEventStatus);
    STATUS_CLASSES[status].forEach((c) => this.renderer.addClass(element, c));
    this.renderer.setAttribute(element, 'data-status', status);
  }
}
