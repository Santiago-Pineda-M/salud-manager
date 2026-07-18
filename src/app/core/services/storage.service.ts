import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class StorageService {
  private prefix = 'saludmanager_';
  private _cleared = false;

  constructor() {
    const val = localStorage.getItem(this.prefix + 'cleared');
    if (val === 'true') {
      this._cleared = true;
      localStorage.removeItem(this.prefix + 'cleared');
    }
  }

  set(key: string, value: any): void {
    try {
      localStorage.setItem(this.prefix + key, JSON.stringify(value));
    } catch (e) {
      console.error('Error guardando en localStorage:', e);
    }
  }

  get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(this.prefix + key);
      return item ? JSON.parse(item) : null;
    } catch {
      return null;
    }
  }

  remove(key: string): void {
    localStorage.removeItem(this.prefix + key);
  }

  clear(): void {
    const keys = Object.keys(localStorage).filter(k => k.startsWith(this.prefix));
    keys.forEach(k => localStorage.removeItem(k));
  }

  clearAll(): void {
    const preserve = ['users', 'currentUser'];
    const keys = Object.keys(localStorage).filter(k =>
      k.startsWith(this.prefix) && !preserve.some(p => k === this.prefix + p)
    );
    keys.forEach(k => localStorage.removeItem(k));
    localStorage.setItem(this.prefix + 'cleared', 'true');
  }

  isCleared(): boolean {
    return this._cleared;
  }

  generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
  }
}
