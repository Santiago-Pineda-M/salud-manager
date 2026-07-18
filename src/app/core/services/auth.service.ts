import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { StorageService } from './storage.service';
import { User } from '../models/user.model';
import { MOCK_USERS } from './mock-data';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$: Observable<User | null> = this.currentUserSubject.asObservable();

  constructor(private storage: StorageService, private router: Router) {
    const user = this.storage.get<User>('currentUser');
    if (user) {
      this.currentUserSubject.next(user);
    }
  }

  get currentUser(): User | null {
    return this.currentUserSubject.value;
  }

  get isLoggedIn(): boolean {
    return this.currentUser !== null;
  }

  login(email: string, password: string): boolean {
    const users = this.storage.get<User[]>('users') || MOCK_USERS;
    const user = users.find(u => u.email === email && u.password === password && u.activo);
    if (user) {
      this.storage.set('currentUser', user);
      this.currentUserSubject.next(user);
      return true;
    }
    return false;
  }

  logout(): void {
    this.storage.remove('currentUser');
    this.currentUserSubject.next(null);
    this.router.navigate(['/auth/login']);
  }

  hasRole(roles: string[]): boolean {
    return this.currentUser ? roles.includes(this.currentUser.rol) : false;
  }

  initializeUsers(): void {
    const existing = this.storage.get<User[]>('users');
    if (!existing || existing.length === 0) {
      this.storage.set('users', MOCK_USERS);
    }
  }
}
