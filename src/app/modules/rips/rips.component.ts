import { Component, OnInit } from '@angular/core';
import { RipsService } from '../../core/services/rips.service';
import { PermissionsService } from '../../core/services/permissions.service';
import { RIPS } from '../../core/models/rips.model';

@Component({
  selector: 'app-rips',
  template: `
    <div>
      <div class="flex-between mb-24">
        <h4>Registros Individuales de Prestación de Servicios (RIPS)</h4>
        <div class="gap-8" style="display:flex" *ngIf="perms.puedeAccion('rips', 'enviar')">
          <button class="btn btn-warning" (click)="validarTodos()"><i class="bi bi-check-all"></i> Validar Todos</button>
          <button class="btn btn-success" (click)="enviarTodos()"><i class="bi bi-send"></i> Enviar a ADRES</button>
        </div>
      </div>

      <div class="stats-grid mb-24">
        <div class="stat-card"><div class="stat-icon blue"><i class="bi bi-file-earmark"></i></div><div><div class="stat-value">{{ stats.total }}</div><div class="stat-label">Total RIPS</div></div></div>
        <div class="stat-card yellow"><div class="stat-icon yellow"><i class="bi bi-hourglass"></i></div><div><div class="stat-value">{{ stats.generados }}</div><div class="stat-label">Generados</div></div></div>
        <div class="stat-card green"><div class="stat-icon green"><i class="bi bi-check-circle"></i></div><div><div class="stat-value">{{ stats.aceptados }}</div><div class="stat-label">Aceptados</div></div></div>
        <div class="stat-card red"><div class="stat-icon red"><i class="bi bi-x-circle"></i></div><div><div class="stat-value">{{ stats.rechazados }}</div><div class="stat-label">Rechazados</div></div></div>
      </div>

      <div class="card mb-24">
        <div class="filters-bar">
          <div class="filter-group">
            <label>Paciente</label>
            <input type="text" class="form-control" placeholder="Buscar paciente..." [(ngModel)]="searchPaciente" (input)="applyFilters()" style="width:200px">
          </div>
          <div class="filter-group">
            <label>Estado</label>
            <select class="form-control" [(ngModel)]="filterEstado" (change)="applyFilters()" style="width:150px">
              <option value="">Todos</option>
              <option value="generado">Generado</option>
              <option value="validado">Validado</option>
              <option value="enviado">Enviado</option>
              <option value="aceptado">Aceptado</option>
              <option value="rechazado">Rechazado</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Tipo Servicio</label>
            <select class="form-control" [(ngModel)]="filterTipoServicio" (change)="applyFilters()" style="width:180px">
              <option value="">Todos</option>
              <option value="AC">AC - Consulta</option>
              <option value="AP">AP - Procedimiento</option>
              <option value="AU">AU - Urgencia</option>
              <option value="AT">AT - Traslado</option>
              <option value="AM">AM - Medicamentos</option>
              <option value="AH">AH - Hospitalización</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Desde</label>
            <input type="date" class="form-control" [(ngModel)]="fechaDesde" (change)="applyFilters()" style="width:160px">
          </div>
          <div class="filter-group">
            <label>Hasta</label>
            <input type="date" class="form-control" [(ngModel)]="fechaHasta" (change)="applyFilters()" style="width:160px">
          </div>
          <button class="btn-clear" (click)="clearFilters()" *ngIf="hasActiveFilters()">
            <i class="bi bi-x-lg"></i> Limpiar
          </button>
        </div>
      </div>

      <div class="card">
        <div class="card-body" style="padding:0">
          <table>
            <thead><tr><th>Paciente</th><th>Documento</th><th>Fecha</th><th>Tipo</th><th>Servicio</th><th>Diagnóstico</th><th>Valor</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
              <tr *ngFor="let r of paginatedRips">
                <td>{{ r.pacienteNombre }}</td>
                <td>{{ r.pacienteDocumento }}</td>
                <td>{{ r.fechaAtencion }}</td>
                <td><span class="badge badge-info">{{ r.tipoServicio }}</span></td>
                <td>{{ r.codigoServicio }}</td>
                <td>{{ r.codigoDiagnostico }} - {{ r.diagnosticoNombre }}</td>
                <td>{{ formatCurrency(r.valorServicio) }}</td>
                <td><span class="badge" [ngClass]="getEstadoBadge(r.estado)">{{ r.estado | titlecase }}</span></td>
                <td>
                  <div class="gap-8" style="display:flex">
                    <button class="btn btn-sm btn-outline" *ngIf="perms.puedeAccion('rips', 'validar') && r.estado === 'generado'" (click)="validar(r.id)">Validar</button>
                    <button class="btn btn-sm btn-success" *ngIf="perms.puedeAccion('rips', 'enviar') && r.estado === 'validado'" (click)="enviar(r.id)">Enviar</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <app-pagination [totalItems]="filtered.length" [pageSize]="pageSize" [currentPage]="page" (pageChange)="onPageChange($event)"></app-pagination>

      <div class="card mt-16">
        <div class="card-header"><h5>Estructura JSON del RIPS (Simulada)</h5></div>
        <div class="card-body">
          <pre style="background:#1a237e; color:#4fc3f7; padding:16px; border-radius:8px; font-size:0.8rem; max-height:300px; overflow:auto">{{ jsonPreview }}</pre>
        </div>
      </div>
    </div>
  `
})
export class RipsComponent implements OnInit {
  rips: RIPS[] = [];
  filtered: RIPS[] = [];
  paginatedRips: RIPS[] = [];
  searchPaciente = '';
  filterEstado = '';
  filterTipoServicio = '';
  fechaDesde = '';
  fechaHasta = '';
  stats: any = {};
  jsonPreview = '';
  page = 1;
  pageSize = 10;

  constructor(private ripsService: RipsService, public perms: PermissionsService) {}

  ngOnInit() {
    this.rips = this.ripsService.getAll();
    this.stats = this.ripsService.getEstadisticas();
    this.filtered = [...this.rips];
    this.updatePagination();
    if (this.rips.length > 0) this.jsonPreview = JSON.stringify(this.rips[0].jsonRIPS, null, 2);
  }

  applyFilters() {
    this.filtered = this.rips.filter(r => {
      const matchPaciente = !this.searchPaciente || r.pacienteNombre.toLowerCase().includes(this.searchPaciente.toLowerCase());
      const matchEstado = !this.filterEstado || r.estado === this.filterEstado;
      const matchTipo = !this.filterTipoServicio || r.tipoServicio === this.filterTipoServicio;
      const matchDesde = !this.fechaDesde || r.fechaAtencion >= this.fechaDesde;
      const matchHasta = !this.fechaHasta || r.fechaAtencion <= this.fechaHasta;
      return matchPaciente && matchEstado && matchTipo && matchDesde && matchHasta;
    });
    this.page = 1;
    this.updatePagination();
  }

  hasActiveFilters(): boolean {
    return !!(this.searchPaciente || this.filterEstado || this.filterTipoServicio || this.fechaDesde || this.fechaHasta);
  }

  clearFilters() {
    this.searchPaciente = '';
    this.filterEstado = '';
    this.filterTipoServicio = '';
    this.fechaDesde = '';
    this.fechaHasta = '';
    this.applyFilters();
  }

  updatePagination() {
    const start = (this.page - 1) * this.pageSize;
    this.paginatedRips = this.filtered.slice(start, start + this.pageSize);
  }

  onPageChange(newPage: number) {
    this.page = newPage;
    this.updatePagination();
  }

  validar(id: string) { this.ripsService.updateEstado(id, 'validado'); this.refresh(); }
  enviar(id: string) { this.ripsService.updateEstado(id, 'enviado'); this.refresh(); }
  validarTodos() { this.rips.filter(r => r.estado === 'generado').forEach(r => this.ripsService.updateEstado(r.id, 'validado')); this.refresh(); }
  enviarTodos() { this.rips.filter(r => r.estado === 'validado').forEach(r => this.ripsService.updateEstado(r.id, 'enviado')); this.refresh(); }
  refresh() { this.rips = this.ripsService.getAll(); this.stats = this.ripsService.getEstadisticas(); this.applyFilters(); }

  getEstadoBadge(e: string): string {
    const m: Record<string, string> = { generado: 'badge-secondary', validado: 'badge-warning', enviado: 'badge-info', aceptado: 'badge-success', rechazado: 'badge-danger' };
    return m[e] || 'badge-secondary';
  }

  formatCurrency(v: number): string {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(v);
  }
}
