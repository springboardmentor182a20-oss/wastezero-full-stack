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
 * @Injectable marks this class as an Angular Service, provided in the root injector.
 * This service manages UI state across components, specifically for controlling
 * the visibility of a global settings modal and dispatching global toast notifications.
 */
@Injectable({
  providedIn: 'root',
})
export class UiService {
  
  // --- Settings Modal Logic (Existing) ---
  private settingsModalVisible = new BehaviorSubject<boolean>(false);

  /**
   * An Observable derived from the BehaviorSubject. Components subscribe to this
   * to react to changes in the modal's visibility state.
   */
  settingsModalVisible$: Observable<boolean> = this.settingsModalVisible.asObservable();

  // --- Toast Notification Logic (NEW) ---
  private toastSubject = new Subject<Toast>();
  
  /**
   * Components subscribe to this observable to listen for new toast messages.
   */
  public toast$ = this.toastSubject.asObservable(); 


  /**
   * Default constructor for the service.
   */
  constructor() {}

  /**
   * Sets the state of the settings modal to visible (true).
   */
  openSettingsModal(): void {
    this.settingsModalVisible.next(true);
    }

  /**
   * Sets the state of the settings modal to hidden (false).
   */
  closeSettingsModal(): void {
    this.settingsModalVisible.next(false);
  }

  /**
   * @method showToast (NEW)
   * Dispatches a new toast message to the global toast container.
   * @param message The text content of the toast.
   * @param type The style/severity of the toast ('success', 'error', 'info', 'warning').
   */
  showToast(message: string, type: Toast['type'] = 'info'): void {
    if (!message) return;
    this.toastSubject.next({ message, type });
  }
}