import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { throwError } from 'rxjs';
import { NotificationCenter } from './notification-center';
import { NotificationService } from '../../../core/services/notification.service';
import { ToastService } from '../../../core/services/toast.service';
import { AppNotification } from '../../../core/models/notification.model';

describe('Notification action failures', () => {
  it('keeps the confirmation open after a failed delete and reports the error', () => {
    const notification: AppNotification = {
      id: 1,
      studentId: 's1',
      type: 'event',
      title: 'Event reminder',
      message: 'Tomorrow',
      link: '/campus-life',
      isRead: false,
      createdAt: '2026-01-01',
    };
    const toast = { error: vi.fn() };
    const service = {
      notifications: signal([notification]),
      delete: vi.fn(() => throwError(() => new Error('Offline'))),
    };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: NotificationService, useValue: service },
        { provide: ToastService, useValue: toast },
      ],
    });
    const component = TestBed.createComponent(NotificationCenter).componentInstance;
    component.toDelete.set(notification);
    component.confirmDelete();
    expect(component.toDelete()).toEqual(notification);
    expect(toast.error).toHaveBeenCalledOnce();
  });
});
