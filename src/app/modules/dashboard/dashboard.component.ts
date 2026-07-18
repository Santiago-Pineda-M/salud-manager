import { Component, OnInit } from '@angular/core';
import { PatientService } from '../../core/services/patient.service';
import { AppointmentService } from '../../core/services/appointment.service';
import { ClinicalService } from '../../core/services/clinical.service';
import { BillingService } from '../../core/services/billing.service';
import { RipsService } from '../../core/services/rips.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  template: `
    <div class="dashboard">
      <div class="welcome-banner mb-24">
        <div>
          <h2>Bienvenido, {{ userName }}</h2>
          <p class="text-muted">Panel de control - {{ today }}</p>
        </div>
        <div class="demo-notice">
          <i class="bi bi-info-circle"></i>
          <span>Modo Demo: Los datos se guardan en el navegador</span>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon blue"><i class="bi bi-people"></i></div>
          <div>
            <div class="stat-value">{{ stats.pacientes }}</div>
            <div class="stat-label">Pacientes Registrados</div>
          </div>
        </div>
        <div class="stat-card green">
          <div class="stat-icon green"><i class="bi bi-calendar-check"></i></div>
          <div>
            <div class="stat-value">{{ stats.citasHoy }}</div>
            <div class="stat-label">Citas Hoy</div>
          </div>
        </div>
        <div class="stat-card yellow">
          <div class="stat-icon yellow"><i class="bi bi-file-medical"></i></div>
          <div>
            <div class="stat-value">{{ stats.historias }}</div>
            <div class="stat-label">Historias Clínicas</div>
          </div>
        </div>
        <div class="stat-card red">
          <div class="stat-icon red"><i class="bi bi-receipt"></i></div>
          <div>
            <div class="stat-value">{{ formatCurrency(stats.facturado) }}</div>
            <div class="stat-label">Total Facturado</div>
          </div>
        </div>
      </div>

      <div class="grid-2 mb-24">
        <div class="card">
          <div class="card-header">
            <h5><i class="bi bi-calendar3"></i> Citas de Hoy</h5>
            <a routerLink="/appointments" class="btn btn-sm btn-accent">Ver Todas</a>
          </div>
          <div class="card-body" style="padding:0">
            <div class="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Hora</th>
                    <th>Paciente</th>
                    <th>Médico</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let a of citasHoy">
                    <td><strong>{{ a.horaInicio }}</strong></td>
                    <td>{{ a.pacienteNombre }}</td>
                    <td>{{ a.medicoNombre }}</td>
                    <td>
                      <span class="badge" [ngClass]="getEstadoBadge(a.estado)">{{ formatEstado(a.estado) }}</span>
                    </td>
                  </tr>
                  <tr *ngIf="citasHoy.length === 0">
                    <td colspan="4" class="text-center text-muted" style="padding:20px">No hay citas programadas hoy</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h5><i class="bi bi-receipt"></i> Últimas Facturas</h5>
            <a routerLink="/billing" class="btn btn-sm btn-accent">Ver Todas</a>
          </div>
          <div class="card-body" style="padding:0">
            <div class="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Número</th>
                    <th>Paciente</th>
                    <th>Total</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let f of ultimasFacturas">
                    <td><strong>{{ f.prefijo }}-{{ f.numero }}</strong></td>
                    <td>{{ f.pacienteNombre }}</td>
                    <td>{{ formatCurrency(f.total) }}</td>
                    <td>
                      <span class="badge" [ngClass]="getFacturaBadge(f.estado)">{{ f.estado | titlecase }}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <h5><i class="bi bi-graph-up"></i> RIPS por Envío</h5>
          </div>
          <div class="card-body">
            <div class="rips-stats">
              <div class="rips-item">
                <span>Generados</span>
                <span class="badge badge-info">{{ stats.rips.generados }}</span>
              </div>
              <div class="rips-item">
                <span>Enviados</span>
                <span class="badge badge-primary">{{ stats.rips.enviados }}</span>
              </div>
              <div class="rips-item">
                <span>Aceptados</span>
                <span class="badge badge-success">{{ stats.rips.aceptados }}</span>
              </div>
              <div class="rips-item">
                <span>Rechazados</span>
                <span class="badge badge-danger">{{ stats.rips.rechazados }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h5><i class="bi bi-exclamation-triangle"></i> Glosas Pendientes</h5>
          </div>
          <div class="card-body">
            <div *ngIf="stats.glosasPendientes > 0">
              <div class="glosa-alert">
                <span class="stat-value text-danger">{{ stats.glosasPendientes }}</span>
                <span>glosas pendientes por resolver</span>
              </div>
              <p class="text-muted" style="font-size:0.85rem; margin-top:8px">Valor total glosado: {{ formatCurrency(stats.valorGlosado) }}</p>
            </div>
            <div *ngIf="stats.glosasPendientes === 0" class="text-center text-muted" style="padding:20px">
              <i class="bi bi-check-circle text-success" style="font-size:2rem"></i>
              <p>No hay glosas pendientes</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .welcome-banner { display: flex; align-items: center; justify-content: space-between; padding: 24px; background: white; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .welcome-banner h2 { font-size: 1.3rem; font-weight: 700; margin-bottom: 4px; }
    .demo-notice { display: flex; align-items: center; gap: 8px; padding: 8px 14px; background: #fff3e0; border-radius: 8px; font-size: 0.8rem; color: #e65100; }
    .rips-stats { display: flex; flex-direction: column; gap: 12px; }
    .rips-item { display: flex; align-items: center; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #f0f0f0; }
    .glosa-alert { text-align: center; padding: 16px; }
    .glosa-alert span { display: block; }
  `]
})
export class DashboardComponent implements OnInit {
  userName = '';
  today = '';
  stats: any = {};
  citasHoy: any[] = [];
  ultimasFacturas: any[] = [];

  constructor(
    private patientService: PatientService,
    private appointmentService: AppointmentService,
    private clinicalService: ClinicalService,
    private billingService: BillingService,
    private ripsService: RipsService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    const user = this.authService.currentUser;
    this.userName = user ? `${user.nombre} ${user.apellido}` : '';
    this.today = new Date().toLocaleDateString('es-CO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    const apptStats = this.appointmentService.getEstadisticas();
    const billingStats = this.billingService.getEstadisticas();
    const ripsStats = this.ripsService.getEstadisticas();
    const glosses = this.billingService.getAllGlosses();

    this.stats = {
      pacientes: this.patientService.getCount(),
      citasHoy: apptStats.hoy,
      historias: this.clinicalService.getCount(),
      facturado: billingStats.totalFacturado,
      rips: ripsStats,
      glosasPendientes: glosses.filter(g => g.estado === 'pendiente').length,
      valorGlosado: glosses.filter(g => g.estado === 'pendiente').reduce((s, g) => s + g.valorGlosado, 0)
    };

    const hoy = new Date().toISOString().split('T')[0];
    this.citasHoy = this.appointmentService.getByDate(hoy);
    this.ultimasFacturas = this.billingService.getAllInvoices().slice(-5).reverse();
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(value);
  }

  getEstadoBadge(estado: string): string {
    const map: Record<string, string> = {
      programada: 'badge-info', confirmada: 'badge-primary', en_atencion: 'badge-warning',
      atendida: 'badge-success', no_asistio: 'badge-danger', cancelada: 'badge-secondary'
    };
    return map[estado] || 'badge-secondary';
  }

  formatEstado(estado: string): string {
    const map: Record<string, string> = {
      programada: 'Programada', confirmada: 'Confirmada', en_atencion: 'En Atención',
      atendida: 'Atendida', no_asistio: 'No Asistió', cancelada: 'Cancelada'
    };
    return map[estado] || estado;
  }

  getFacturaBadge(estado: string): string {
    const map: Record<string, string> = {
      borrador: 'badge-secondary', emitida: 'badge-info', pagada: 'badge-success',
      anulada: 'badge-danger', vencida: 'badge-warning'
    };
    return map[estado] || 'badge-secondary';
  }
}
