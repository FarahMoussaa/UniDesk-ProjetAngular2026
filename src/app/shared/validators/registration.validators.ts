import { AbstractControl, AsyncValidatorFn, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Observable, map, of, switchMap, timer, catchError } from 'rxjs';

/**
 * Validateur SYNCHRONE personnalisé : l'email doit appartenir au domaine de l'université.
 * Retourne null si c'est valide, sinon un objet décrivant l'erreur.
 */
export function universityEmailValidator(domain: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = (control.value as string | null)?.trim().toLowerCase();
    if (!value) return null; // le cas "vide" est géré par Validators.required
    return value.endsWith(`@${domain}`) ? null : { universityEmail: { domain } };
  };
}

/** Refuse un champ qui ne contient que des espaces. */
export const noWhitespaceValidator: ValidatorFn = (control) => {
  const value = control.value as string | null;
  if (value === null || value === '') return null;
  return value.trim().length === 0 ? { whitespace: true } : null;
};

/**
 * Validateur ASYNCHRONE : interroge le serveur pour savoir si l'email est déjà
 * inscrit à cet événement. `timer(400)` évite d'envoyer une requête à chaque touche
 * (effet "debounce") ; pendant ce temps le contrôle a le statut PENDING.
 */
export function alreadyRegisteredValidator(
  check: (email: string) => Observable<boolean>,
): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    const email = (control.value as string | null)?.trim();
    if (!email) return of(null);
    return timer(400).pipe(
      switchMap(() => check(email)),
      map((exists) => (exists ? { alreadyRegistered: true } : null)),
      catchError(() => of(null)), // en cas d'erreur réseau, on ne bloque pas le formulaire
    );
  };
}
