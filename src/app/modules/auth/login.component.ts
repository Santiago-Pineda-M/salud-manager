import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  template: `
    <div class="login-wrapper">
      <div class="login-left">
        <div class="login-brand">
          <i class="bi bi-heart-pulse"></i>
          <h1>SaludManager</h1>
          <p>Sistema de Gestión Integral en Salud</p>
          <p class="subtitle">EPS · IPS · Historia Clínica · Facturación Electrónica</p>
        </div>
        <div class="login-features">
          <div class="feature"><i class="bi bi-check-circle"></i><span>Historia Clínica Electrónica (Res. 3100)</span></div>
          <div class="feature"><i class="bi bi-check-circle"></i><span>Facturación Electrónica DIAN</span></div>
          <div class="feature"><i class="bi bi-check-circle"></i><span>RIPS Automáticos</span></div>
          <div class="feature"><i class="bi bi-check-circle"></i><span>Interoperabilidad HL7 FHIR</span></div>
        </div>
      </div>
      <div class="login-right">
        <div class="login-form">
          <h2>Iniciar Sesión</h2>
          <div class="demo-info">
            <i class="bi bi-info-circle"></i>
            <span>Demo con datos de prueba</span>
          </div>
          <div class="form-group">
            <label>Correo Electrónico</label>
            <input type="email" class="form-control" [(ngModel)]="email" placeholder="usuario@saludmanager.com">
          </div>
          <div class="form-group">
            <label>Contraseña</label>
            <div class="password-wrapper">
              <input [type]="showPassword ? 'text' : 'password'" class="form-control" [(ngModel)]="password" placeholder="••••••••" (keyup.enter)="login()">
              <button type="button" class="password-toggle" (click)="showPassword = !showPassword">
                <i class="bi" [ngClass]="showPassword ? 'bi-eye-slash' : 'bi-eye'"></i>
              </button>
            </div>
          </div>
          <div class="alert alert-danger" *ngIf="error">{{ error }}</div>
          <button class="btn btn-primary btn-lg w-full" (click)="login()" [disabled]="loading">
            <span *ngIf="loading">Ingresando...</span>
            <span *ngIf="!loading">Ingresar</span>
          </button>
          <div class="users-list mt-16">
            <p class="text-muted mb-8">Usuarios de prueba:</p>
            <div class="user-option" *ngFor="let u of demoUsers" (click)="selectUser(u.email, u.pass)">
              <strong>{{ u.role }}</strong>
              <span>{{ u.email }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-wrapper { display: flex; height: 100vh; }
    .login-left { flex: 1; background: linear-gradient(135deg, #1a237e 0%, #0d47a1 50%, #01579b 100%); color: white; display: flex; flex-direction: column; justify-content: center; padding: 60px; }
    .login-brand { margin-bottom: 48px; }
    .login-brand i { font-size: 3rem; color: #4fc3f7; display: block; margin-bottom: 16px; }
    .login-brand h1 { font-size: 2.5rem; font-weight: 700; margin-bottom: 8px; }
    .login-brand p { font-size: 1.1rem; opacity: 0.9; }
    .login-brand .subtitle { font-size: 0.85rem; opacity: 0.6; margin-top: 8px; }
    .login-features { display: flex; flex-direction: column; gap: 12px; }
    .feature { display: flex; align-items: center; gap: 10px; font-size: 0.95rem; opacity: 0.9; }
    .feature i { color: #4fc3f7; font-size: 1.1rem; }
    .login-right { flex: 1; display: flex; align-items: center; justify-content: center; background: #f5f7fa; }
    .login-form { width: 100%; max-width: 400px; padding: 40px; }
    .login-form h2 { font-size: 1.5rem; font-weight: 700; margin-bottom: 8px; }
    .demo-info { display: flex; align-items: center; gap: 8px; padding: 10px 14px; background: #e3f2fd; border-radius: 8px; margin-bottom: 24px; font-size: 0.85rem; color: #1565c0; }
    .users-list { border-top: 1px solid #e0e0e0; padding-top: 16px; }
    .user-option { padding: 8px 12px; border: 1px solid #e0e0e0; border-radius: 8px; margin-bottom: 8px; cursor: pointer; transition: all 0.2s; display: flex; flex-direction: column; }
    .user-option:hover { background: #e3f2fd; border-color: #90caf9; }
    .user-option strong { font-size: 0.8rem; color: #1565c0; }
    .user-option span { font-size: 0.8rem; color: #666; }
    .password-wrapper { position: relative; }
    .password-wrapper .form-control { padding-right: 44px; }
    .password-toggle {
      position: absolute; right: 8px; top: 50%; transform: translateY(-50%);
      background: none; border: none; cursor: pointer; color: #757575;
      padding: 4px; font-size: 1.1rem; line-height: 1;
    }
    .password-toggle:hover { color: #333; }
    @media (max-width: 768px) { .login-left { display: none; } }
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  showPassword = false;
  error = '';
  loading = false;

  demoUsers = [
    { email: 'admin@saludmanager.com', pass: 'admin123', role: 'Administrador' },
    { email: 'medico@saludmanager.com', pass: 'medico123', role: 'Médico' },
    { email: 'recepcion@saludmanager.com', pass: 'rec123', role: 'Recepción' },
    { email: 'facturacion@saludmanager.com', pass: 'fac123', role: 'Facturación' }
  ];

  constructor(private auth: AuthService, private router: Router) {
    if (this.auth.isLoggedIn) {
      this.router.navigate(['/dashboard']);
    }
  }

  selectUser(email: string, pass: string) {
    this.email = email;
    this.password = pass;
  }

  login() {
    this.error = '';
    this.loading = true;
    setTimeout(() => {
      const success = this.auth.login(this.email, this.password);
      if (success) {
        this.router.navigate(['/dashboard']);
      } else {
        this.error = 'Credenciales incorrectas. Use uno de los usuarios de prueba.';
      }
      this.loading = false;
    }, 500);
  }
}
