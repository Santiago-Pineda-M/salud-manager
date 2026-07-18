import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { PermissionsService } from '../core/services/permissions.service';
import { User } from '../core/models/user.model';

interface NavItem {
  route: string;
  icon: string;
  label: string;
  module: string;
}

@Component({
  selector: 'app-layout',
  template: `
    <div class="layout-wrapper">
      <aside class="sidebar" [class.collapsed]="sidebarCollapsed">
        <div class="sidebar-header">
          <div class="logo" *ngIf="!sidebarCollapsed">
            <i class="bi bi-heart-pulse"></i>
            <span>SaludManager</span>
          </div>
          <button class="btn-toggle" (click)="sidebarCollapsed = !sidebarCollapsed">
            <i class="bi" [ngClass]="sidebarCollapsed ? 'bi-chevron-right' : 'bi-chevron-left'"></i>
          </button>
        </div>
        <nav class="sidebar-nav">
          <a *ngFor="let item of visibleNavItems"
             [routerLink]="item.route"
             routerLinkActive="active"
             class="nav-item">
            <i class="bi" [ngClass]="item.icon"></i>
            <span *ngIf="!sidebarCollapsed">{{ item.label }}</span>
          </a>
        </nav>
        <div class="sidebar-footer" *ngIf="!sidebarCollapsed">
          <div class="role-badge">
            <i class="bi bi-shield-check"></i>
            <span>{{ getRolLabel() }}</span>
          </div>
          <div class="demo-badge">
            <i class="bi bi-info-circle"></i>
            <span>Demo - Datos locales</span>
          </div>
        </div>
      </aside>
      <main class="main-content">
        <header class="topbar">
          <div class="topbar-left">
            <h4 class="page-title">{{ pageTitle }}</h4>
          </div>
          <div class="topbar-right">
            <div class="user-info" *ngIf="currentUser">
              <div class="user-avatar">{{ getInitials() }}</div>
              <div class="user-details">
                <span class="user-name">{{ currentUser.nombre }} {{ currentUser.apellido }}</span>
                <span class="user-role">{{ currentUser.rol | titlecase }}</span>
              </div>
              <button class="btn btn-sm btn-outline-danger" (click)="logout()">
                <i class="bi bi-box-arrow-right"></i>
              </button>
            </div>
          </div>
        </header>
        <div class="content-wrapper">
          <router-outlet></router-outlet>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .layout-wrapper { display: flex; height: 100vh; overflow: hidden; }
    .sidebar { width: 260px; background: linear-gradient(180deg, #1a237e 0%, #0d47a1 100%); color: white; display: flex; flex-direction: column; transition: width 0.3s ease; flex-shrink: 0; }
    .sidebar.collapsed { width: 70px; }
    .sidebar-header { display: flex; align-items: center; justify-content: space-between; padding: 16px; border-bottom: 1px solid rgba(255,255,255,0.1); }
    .logo { display: flex; align-items: center; gap: 10px; font-size: 1.2rem; font-weight: 700; }
    .logo i { font-size: 1.5rem; color: #4fc3f7; }
    .btn-toggle { background: none; border: none; color: rgba(255,255,255,0.7); cursor: pointer; padding: 4px; }
    .btn-toggle:hover { color: white; }
    .sidebar-nav { flex: 1; padding: 8px 0; overflow-y: auto; }
    .nav-item { display: flex; align-items: center; gap: 12px; padding: 12px 20px; color: rgba(255,255,255,0.8); text-decoration: none; transition: all 0.2s; font-size: 0.9rem; }
    .nav-item:hover { background: rgba(255,255,255,0.1); color: white; }
    .nav-item.active { background: rgba(255,255,255,0.15); color: #4fc3f7; border-left: 3px solid #4fc3f7; }
    .nav-item i { font-size: 1.1rem; width: 24px; text-align: center; }
    .sidebar-footer { padding: 12px 16px; border-top: 1px solid rgba(255,255,255,0.1); }
    .role-badge { display: flex; align-items: center; gap: 8px; font-size: 0.8rem; color: #4fc3f7; background: rgba(255,255,255,0.08); padding: 8px 12px; border-radius: 6px; margin-bottom: 8px; font-weight: 600; }
    .demo-badge { display: flex; align-items: center; gap: 8px; font-size: 0.75rem; color: rgba(255,255,255,0.6); background: rgba(255,255,255,0.05); padding: 8px 12px; border-radius: 6px; }
    .main-content { flex: 1; display: flex; flex-direction: column; overflow: hidden; background: #f5f7fa; }
    .topbar { display: flex; align-items: center; justify-content: space-between; padding: 12px 24px; background: white; border-bottom: 1px solid #e0e0e0; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
    .page-title { margin: 0; font-size: 1.1rem; font-weight: 600; color: #333; }
    .user-info { display: flex; align-items: center; gap: 10px; }
    .user-avatar { width: 36px; height: 36px; border-radius: 50%; background: #1a237e; color: white; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; font-weight: 600; }
    .user-details { display: flex; flex-direction: column; }
    .user-name { font-size: 0.85rem; font-weight: 600; color: #333; }
    .user-role { font-size: 0.7rem; color: #888; }
    .content-wrapper { flex: 1; overflow-y: auto; padding: 24px; }
  `]
})
export class LayoutComponent implements OnInit {
  currentUser: User | null = null;
  sidebarCollapsed = false;
  pageTitle = 'Dashboard';
  visibleNavItems: NavItem[] = [];

  private allNavItems: NavItem[] = [
    { route: '/dashboard', icon: 'bi-speedometer2', label: 'Dashboard', module: 'dashboard' },
    { route: '/patients', icon: 'bi-people', label: 'Pacientes', module: 'patients' },
    { route: '/appointments', icon: 'bi-calendar-check', label: 'Citas', module: 'appointments' },
    { route: '/clinical', icon: 'bi-journal-medical', label: 'Historia Clínica', module: 'clinical' },
    { route: '/billing', icon: 'bi-receipt', label: 'Facturación', module: 'billing' },
    { route: '/rips', icon: 'bi-file-earmark-check', label: 'RIPS', module: 'rips' },
    { route: '/reports', icon: 'bi-graph-up', label: 'Reportes', module: 'reports' },
    { route: '/settings', icon: 'bi-gear', label: 'Configuración', module: 'settings' }
  ];

  private pageTitles: Record<string, string> = {
    '/dashboard': 'Dashboard',
    '/patients': 'Gestión de Pacientes',
    '/appointments': 'Agenda de Citas',
    '/clinical': 'Historia Clínica Electrónica',
    '/billing': 'Facturación Electrónica',
    '/rips': 'RIPS',
    '/reports': 'Reportes y Analítica',
    '/settings': 'Configuración del Sistema'
  };

  private rolLabels: Record<string, string> = {
    admin: 'Administrador',
    medico: 'Médico',
    enfermera: 'Enfermera',
    recepcion: 'Recepción',
    facturador: 'Facturación',
    auditor: 'Auditor'
  };

  constructor(
    private auth: AuthService,
    private permissions: PermissionsService,
    private router: Router
  ) {}

  ngOnInit() {
    this.currentUser = this.auth.currentUser;
    this.visibleNavItems = this.allNavItems.filter(item => this.permissions.puedeVer(item.module));

    this.router.events.subscribe(() => {
      const url = this.router.url;
      for (const key of Object.keys(this.pageTitles)) {
        if (url.startsWith(key)) {
          this.pageTitle = this.pageTitles[key];
          return;
        }
      }
      this.pageTitle = 'SaludManager';
    });
  }

  getInitials(): string {
    if (!this.currentUser) return '';
    return this.currentUser.nombre.charAt(0) + this.currentUser.apellido.charAt(0);
  }

  getRolLabel(): string {
    if (!this.currentUser) return '';
    return this.rolLabels[this.currentUser.rol] || this.currentUser.rol;
  }

  logout() {
    this.auth.logout();
  }
}
