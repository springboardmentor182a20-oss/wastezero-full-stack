import { Injectable } from '@angular/core';

/**
 * Storage Service
 * 
 * Manages user session storage with support for multiple accounts in same browser.
 * 
 * Storage Strategy:
 * - sessionStorage: Per-tab storage (allows multiple accounts in different tabs)
 * - localStorage: Cross-tab storage (traditional single-account mode)
 * 
 * To enable multi-account mode, set USE_SESSION_STORAGE = true
 */

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  
  // 🔧 Toggle this to enable multi-account support
  // true = Each tab can have different account (sessionStorage)
  // false = One account across all tabs (localStorage)
  private USE_SESSION_STORAGE = false;

  constructor() {
    console.log('🔐 Storage Mode:', this.USE_SESSION_STORAGE ? 'SESSION (Multi-Account)' : 'LOCAL (Single-Account)');
  }

  /**
   * Get the active storage mechanism
   */
  private getStorage(): Storage {
    return this.USE_SESSION_STORAGE ? sessionStorage : localStorage;
  }

  /**
   * Set item in storage
   */
  setItem(key: string, value: string): void {
    this.getStorage().setItem(key, value);
  }

  /**
   * Get item from storage
   */
  getItem(key: string): string | null {
    return this.getStorage().getItem(key);
  }

  /**
   * Remove item from storage
   */
  removeItem(key: string): void {
    this.getStorage().removeItem(key);
  }

  /**
   * Clear all storage
   */
  clear(): void {
    this.getStorage().clear();
  }

  /**
   * Store user data
   */
  setUser(userData: any): void {
    this.setItem('currentUser', JSON.stringify(userData));
  }

  /**
   * Get user data
   */
  getUser(): any {
    const userData = this.getItem('currentUser');
    return userData ? JSON.parse(userData) : null;
  }

  /**
   * Store JWT token
   */
  setToken(token: string): void {
    this.setItem('token', token);
  }

  /**
   * Get JWT token
   */
  getToken(): string | null {
    return this.getItem('token');
  }

  /**
   * Set login status
   */
  setLoggedIn(status: boolean): void {
    this.setItem('isLoggedIn', status ? 'true' : 'false');
  }

  /**
   * Check if user is logged in
   */
  isLoggedIn(): boolean {
    return this.getItem('isLoggedIn') === 'true';
  }

  /**
   * Clear all auth data (logout)
   */
  clearAuth(): void {
    this.removeItem('currentUser');
    this.removeItem('token');
    this.removeItem('isLoggedIn');
  }

  /**
   * Get storage mode info
   */
  getStorageMode(): { mode: string; description: string } {
    return {
      mode: this.USE_SESSION_STORAGE ? 'SESSION' : 'LOCAL',
      description: this.USE_SESSION_STORAGE 
        ? 'Multi-Account: Each tab can have different user'
        : 'Single-Account: One user across all tabs'
    };
  }

  /**
   * Switch storage mode (useful for testing)
   */
  switchStorageMode(): void {
    this.USE_SESSION_STORAGE = !this.USE_SESSION_STORAGE;
    console.log('🔄 Switched to:', this.getStorageMode());
  }
}
