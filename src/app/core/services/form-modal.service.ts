import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
@Injectable({ providedIn: 'root' })
export class FormModalService {
  private readonly router = inject(Router);
  private readonly changed = new Subject<void>();
  readonly saved$ = this.changed.asObservable();
  open(path: string): void {
    const url = this.router.parseUrl(path);
    const segments = url.root.children['primary']?.segments.map((s) => s.path) ?? [];
    void this.router.navigate([{ outlets: { modal: segments } }], {
      relativeTo: this.router.routerState.root,
      queryParams: url.queryParams,
      queryParamsHandling: 'merge',
    });
  }
  close(): void {
    const tree = this.router.parseUrl(this.router.url);
    delete tree.root.children['modal'];
    void this.router.navigateByUrl(tree);
  }
  complete(path: string): void {
    this.changed.next();
    void this.router.navigateByUrl(path);
  }
}
