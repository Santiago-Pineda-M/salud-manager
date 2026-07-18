import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { PermissionsService } from '../services/permissions.service';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(
    private auth: AuthService,
    private permissions: PermissionsService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    if (!this.auth.isLoggedIn) {
      this.router.navigate(['/auth/login']);
      return false;
    }

    const requiredModule = route.data['module'] as string;
    const requiredAction = route.data['action'] as string;

    if (requiredModule && !this.permissions.puedeVer(requiredModule)) {
      this.router.navigate(['/dashboard']);
      return false;
    }

    if (requiredModule && requiredAction) {
      if (requiredAction === 'crear' && !this.permissions.puedeCrear(requiredModule)) {
        this.router.navigate(['/dashboard']);
        return false;
      }
      if (requiredAction === 'editar' && !this.permissions.puedeEditar(requiredModule)) {
        this.router.navigate(['/dashboard']);
        return false;
      }
    }

    return true;
  }
}
