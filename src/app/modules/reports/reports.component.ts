import { Component, OnInit } from '@angular/core';
import { PatientService } from '../../core/services/patient.service';
import { AppointmentService } from '../../core/services/appointment.service';
import { ClinicalService } from '../../core/services/clinical.service';
import { BillingService } from '../../core/services/billing.service';
import { RipsService } from '../../core/services/rips.service';
import { PermissionsService } from '../../core/services/permissions.service';

@Component({
  selector: 'app-reports',
  template: `
    <div>
      <h4 class="mb-24">Reportes y Analítica</h4>

      <div class="stats-grid mb-24">
        <div class="stat-card"><div class="stat-icon blue"><i class="bi bi-people"></i></div><div><div class="stat-value">{{ patientCount }}</div><div class="stat-label">Total Pacientes</div></div></div>
        <div class="stat-card green"><div class="stat-icon green"><i class="bi bi-calendar-check"></i></div><div><div class="stat-value">{{ apptStats.total }}</div><div class="stat-label">Total Citas</div></div></div>
        <div class="stat-card yellow"><div class="stat-icon yellow"><i class="bi bi-journal-text"></i></div><div><div class="stat-value">{{ clinicalCount }}</div><div class="stat-label">Historias Clínicas</div></div></div>
        <div class="stat-card red"><div class="stat-icon red"><i class="bi bi-cash-stack"></i></div><div><div class="stat-value">{{ formatCurrency(billingStats.totalFacturado) }}</div><div class="stat-label">Facturado Total</div></div></div>
      </div>

      <div class="grid-2 mb-24" *ngIf="perms.puedeAccion('reports', 'reporte_produccion') || perms.puedeAccion('reports', 'reporte_completo')">
        <div class="card">
          <div class="card-header"><h5>Distribución de Citas por Estado</h5></div>
          <div class="card-body">
            <div class="chart-bars">
              <div class="chart-bar" *ngFor="let item of apptByEstado">
                <div class="bar-label">{{ item.label }}</div>
                <div class="bar-track">
                  <div class="bar-fill" [style.width]="item.pct + '%'" [style.background]="item.color"></div>
                </div>
                <div class="bar-value">{{ item.count }}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h5>Facturación por Estado</h5></div>
          <div class="card-body">
            <div class="chart-bars">
              <div class="chart-bar" *ngFor="let item of invByEstado">
                <div class="bar-label">{{ item.label }}</div>
                <div class="bar-track">
                  <div class="bar-fill" [style.width]="item.pct + '%'" [style.background]="item.color"></div>
                </div>
                <div class="bar-value">{{ formatCurrency(item.valor) }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="grid-2" *ngIf="perms.puedeAccion('reports', 'reporte_completo') || perms.puedeAccion('reports', 'reporte_produccion')">
        <div class="card">
          <div class="card-header"><h5>Pacientes por EPS</h5></div>
          <div class="card-body">
            <div *ngFor="let item of patientsByEps" class="flex-between mb-8" style="padding:8px 0; border-bottom:1px solid #f0f0f0">
              <span><span class="badge badge-info">{{ item.eps }}</span></span>
              <strong>{{ item.count }} pacientes</strong>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h5>RIPS por Tipo de Servicio</h5></div>
          <div class="card-body">
            <div *ngFor="let item of ripsByTipo" class="flex-between mb-8" style="padding:8px 0; border-bottom:1px solid #f0f0f0">
              <span><span class="badge badge-primary">{{ item.tipo }}</span> {{ item.nombre }}</span>
              <strong>{{ item.count }}</strong>
            </div>
          </div>
        </div>
      </div>

      <div class="card mt-16" *ngIf="perms.puedeAccion('reports', 'reporte_completo')">
        <div class="card-header"><h5>Resumen Ejecutivo</h5></div>
        <div class="card-body">
          <div class="grid-3">
            <div><strong>Producción Médica:</strong><br>{{ clinicalCount }} atenciones documentadas</div>
            <div><strong>Recaudo:</strong><br>{{ formatCurrency(billingStats.totalPagado) }} de {{ formatCurrency(billingStats.totalFacturado) }}</div>
            <div><strong>Cumplimiento RIPS:</strong><br>{{ ripsStats.aceptados }}/{{ ripsStats.total }} registros aceptados</div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .chart-bars { display: flex; flex-direction: column; gap: 12px; }
    .chart-bar { display: flex; align-items: center; gap: 12px; }
    .bar-label { width: 100px; font-size: 0.8rem; color: #666; text-align: right; }
    .bar-track { flex: 1; height: 24px; background: #f0f0f0; border-radius: 4px; overflow: hidden; }
    .bar-fill { height: 100%; border-radius: 4px; transition: width 0.5s; }
    .bar-value { width: 80px; font-size: 0.8rem; font-weight: 600; }
  `]
})
export class ReportsComponent implements OnInit {
  patientCount = 0;
  clinicalCount = 0;
  apptStats: any = {};
  billingStats: any = {};
  ripsStats: any = {};
  apptByEstado: any[] = [];
  invByEstado: any[] = [];
  patientsByEps: any[] = [];
  ripsByTipo: any[] = [];

  constructor(
    private patientService: PatientService, private apptService: AppointmentService,
    private clinicalService: ClinicalService, private billingService: BillingService,
    private ripsService: RipsService,
    public perms: PermissionsService
  ) {}

  ngOnInit() {
    this.patientCount = this.patientService.getCount();
    this.clinicalCount = this.clinicalService.getCount();
    this.apptStats = this.apptService.getEstadisticas();
    this.billingStats = this.billingService.getEstadisticas();
    this.ripsStats = this.ripsService.getEstadisticas();

    const total = this.apptStats.total || 1;
    this.apptByEstado = [
      { label: 'Atendidas', count: this.apptStats.atendidas, pct: (this.apptStats.atendidas / total) * 100, color: '#43a047' },
      { label: 'Programadas', count: this.apptStats.programadas, pct: (this.apptStats.programadas / total) * 100, color: '#039be5' },
      { label: 'No Asistió', count: this.apptStats.noAsistieron, pct: (this.apptStats.noAsistieron / total) * 100, color: '#e53935' },
      { label: 'Canceladas', count: this.apptStats.canceladas, pct: (this.apptStats.canceladas / total) * 100, color: '#9e9e9e' }
    ];

    const invTotal = this.billingStats.totalFacturado || 1;
    this.invByEstado = [
      { label: 'Pagadas', valor: this.billingStats.totalPagado, pct: (this.billingStats.totalPagado / invTotal) * 100, color: '#43a047' },
      { label: 'Por Cobrar', valor: this.billingStats.porCobrar, pct: (this.billingStats.porCobrar / invTotal) * 100, color: '#f9a825' }
    ];

    const patients = this.patientService.getAll();
    const epsCount: Record<string, number> = {};
    patients.forEach(p => { epsCount[p.eps] = (epsCount[p.eps] || 0) + 1; });
    this.patientsByEps = Object.entries(epsCount).map(([eps, count]) => ({ eps, count })).sort((a, b) => b.count - a.count);

    const rips = this.ripsService.getAll();
    const tipoCount: Record<string, number> = {};
    rips.forEach(r => { tipoCount[r.tipoServicio] = (tipoCount[r.tipoServicio] || 0) + 1; });
    const tipoNames: Record<string, string> = { AC: 'Consulta', AP: 'Procedimiento', AU: 'Urgencia', AT: 'Traslado', AM: 'Medicamentos', AH: 'Hospitalización', AY: 'Otros', ER: 'Recién Nacido', RC: 'Control' };
    this.ripsByTipo = Object.entries(tipoCount).map(([tipo, count]) => ({ tipo, nombre: tipoNames[tipo] || tipo, count })).sort((a, b) => b.count - a.count);
  }

  formatCurrency(v: number): string {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(v || 0);
  }
}
