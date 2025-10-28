// client/src/app/services/ui.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs'; // Imported Observable for JSDoc

/**
 * @Injectable marks this class as an Angular Service, provided in the root injector.
 * This service manages UI state across components, specifically for controlling
 * the visibility of a global settings modal using reactive programming (RxJS).
 */
@Injectable({
  providedIn: 'root',
})
export class UiService {
  /**
   * BehaviorSubject holds the current state of the settings modal visibility (false = hidden, true = visible).
   * It is private to prevent components from directly calling 'next()'.
   * It initializes with a default value of 'false'.
   */
  private settingsModalVisible = new BehaviorSubject<boolean>(false);

  /**
   * An Observable derived from the BehaviorSubject. Components subscribe to this
   * to react to changes in the modal's visibility state.
   * The '$' suffix is a common convention for Observable properties.
   */
  settingsModalVisible$: Observable<boolean> = this.settingsModalVisible.asObservable();

  /**
   * Default constructor for the service.
   */
  constructor() {}

  /**
   * Sets the state of the settings modal to visible (true).
   * Components responsible for displaying the modal should subscribe to 'settingsModalVisible$'.
   */
  openSettingsModal(): void {
    this.settingsModalVisible.next(true);
  }

  /**
   * Sets the state of the settings modal to hidden (false).
   * This function is typically called when the user closes the modal.
   */
  closeSettingsModal(): void {
    this.settingsModalVisible.next(false);
  }
}