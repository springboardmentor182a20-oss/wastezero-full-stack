// client/src/app/services/ui.service.ts

import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs'; 

/**
 * Interface for a transient notification (Toast).
 */
export interface Toast {
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

/**
 * Service manages UI state (like modal visibility) and dispatches global toast notifications.
 */
@Injectable({
  providedIn: 'root',
})
export class UiService {
  
  // --- Settings Modal Logic ---
  private settingsModalVisible = new BehaviorSubject<boolean>(false);
  settingsModalVisible$: Observable<boolean> = this.settingsModalVisible.asObservable();

  // --- Toast Notification Logic ---
  private toastSubject = new Subject<Toast>();
  public toast$ = this.toastSubject.asObservable(); 


  constructor() {}

  /**
   * Opens the global settings modal.
   */
  openSettingsModal(): void {
    this.settingsModalVisible.next(true);
  }

  /**
   * Closes the global settings modal.
   */
  closeSettingsModal(): void {
    this.settingsModalVisible.next(false);
  }

  /**
   * Dispatches a new toast message to the global toast container.
   * @param message The text content of the toast.
   * @param type The style/severity of the toast ('success', 'error', 'info', 'warning').
   */
  showToast(message: string, type: Toast['type'] = 'info'): void {
    if (!message) return;
    this.toastSubject.next({ message, type });
  }
}
