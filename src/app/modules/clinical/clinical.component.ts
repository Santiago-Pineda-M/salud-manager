import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ClinicalService } from '../../core/services/clinical.service';
import { AuthService } from '../../core/services/auth.service';
import { PermissionsService } from '../../core/services/permissions.service';
import { ClinicalHistory } from '../../core/models/clinical.model';

@Component({
  selector: 'app-clinical',
  template: `
    <div>
      <div class="flex-between mb-24">
        <h4>Historias Clínicas</h4>
        <button class="btn btn-primary" routerLink="/clinical/new" *ngIf="perms.puedeCrear('clinical')">
          <i class="bi bi-plus-lg"></i> Nueva Historia Clínica
        </button>
      </div>

      <div class="card mb-24">
        <div class="filters-bar">
          <div class="filter-group">
            <label>Paciente / Documento</label>
            <input type="text" class="form-control" placeholder="Buscar..." [(ngModel)]="searchTerm" (input)="applyFilters()" style="width:220px">
          </div>
          <div class="filter-group">
            <label>Médico</label>
            <select class="form-control" [(ngModel)]="filterMedico" (change)="applyFilters()" style="width:200px">
              <option value="">Todos</option>
              <option value="Dr. Juan Pérez">Dr. Juan Pérez</option>
              <option value="Dra. María González">Dra. María González</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Estado</label>
            <select class="form-control" [(ngModel)]="filterEstadoHC" (change)="applyFilters()" style="width:140px">
              <option value="">Todos</option>
              <option value="borrador">Borrador</option>
              <option value="completada">Completada</option>
              <option value="firmada">Firmada</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Especialidad</label>
            <select class="form-control" [(ngModel)]="filterEspecialidad" (change)="applyFilters()" style="width:180px">
              <option value="">Todas</option>
              <option value="Medicina General">Medicina General</option>
              <option value="Pediatría">Pediatría</option>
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
            <thead><tr><th>Fecha</th><th>Paciente</th><th>Documento</th><th>Médico</th><th>Especialidad</th><th>Diagnóstico</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
              <tr *ngFor="let hc of paginatedHC">
                <td>{{ hc.fechaAtencion }}</td>
                <td><strong>{{ hc.pacienteNombre }}</strong></td>
                <td>{{ hc.pacienteDoc }}</td>
                <td>{{ hc.medicoNombre }}</td>
                <td>{{ hc.especialidad }}</td>
                <td>{{ hc.diagnosticoPrincipal.codigo }} - {{ hc.diagnosticoPrincipal.descripcion }}</td>
                <td><span class="badge" [ngClass]="hc.estado === 'firmada' ? 'badge-success' : hc.estado === 'completada' ? 'badge-info' : 'badge-warning'">{{ hc.estado | titlecase }}</span></td>
                <td>
                  <div class="gap-8" style="display:flex">
                    <button class="btn btn-sm btn-outline" (click)="viewHC(hc.id)"><i class="bi bi-eye"></i></button>
                    <button class="btn btn-sm btn-success" *ngIf="perms.puedeAccion('clinical', 'firmar') && hc.estado !== 'firmada'" (click)="firmar(hc.id)"><i class="bi bi-pen"></i> Firmar</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <app-pagination [totalItems]="filtered.length" [pageSize]="pageSize" [currentPage]="page" (pageChange)="onPageChange($event)"></app-pagination>
    </div>
  `
})
export class ClinicalComponent implements OnInit {
  all: ClinicalHistory[] = [];
  filtered: ClinicalHistory[] = [];
  paginatedHC: ClinicalHistory[] = [];
  searchTerm = '';
  filterMedico = '';
  filterEstadoHC = '';
  filterEspecialidad = '';
  fechaDesde = '';
  fechaHasta = '';
  page = 1;
  pageSize = 10;

  constructor(
    private clinicalService: ClinicalService,
    private authService: AuthService,
    private router: Router,
    public perms: PermissionsService
  ) {}

  ngOnInit() {
    this.all = this.clinicalService.getAll();
    if (this.authService.hasRole(['medico'])) {
      this.all = this.all.filter(h => h.medicoId === this.authService.currentUser?.id);
    }
    this.filtered = [...this.all];
    this.updatePagination();
  }

  applyFilters() {
    const t = this.searchTerm.toLowerCase();
    this.filtered = this.all.filter(h => {
      const matchText = !t || h.pacienteNombre.toLowerCase().includes(t) || h.pacienteDoc.includes(t);
      const matchMedico = !this.filterMedico || h.medicoNombre === this.filterMedico;
      const matchEstado = !this.filterEstadoHC || h.estado === this.filterEstadoHC;
      const matchEsp = !this.filterEspecialidad || h.especialidad === this.filterEspecialidad;
      const matchDesde = !this.fechaDesde || h.fechaAtencion >= this.fechaDesde;
      const matchHasta = !this.fechaHasta || h.fechaAtencion <= this.fechaHasta;
      return matchText && matchMedico && matchEstado && matchEsp && matchDesde && matchHasta;
    });
    this.page = 1;
    this.updatePagination();
  }

  hasActiveFilters(): boolean {
    return !!(this.searchTerm || this.filterMedico || this.filterEstadoHC || this.filterEspecialidad || this.fechaDesde || this.fechaHasta);
  }

  clearFilters() {
    this.searchTerm = '';
    this.filterMedico = '';
    this.filterEstadoHC = '';
    this.filterEspecialidad = '';
    this.fechaDesde = '';
    this.fechaHasta = '';
    this.applyFilters();
  }

  updatePagination() {
    const start = (this.page - 1) * this.pageSize;
    this.paginatedHC = this.filtered.slice(start, start + this.pageSize);
  }

  onPageChange(newPage: number) {
    this.page = newPage;
    this.updatePagination();
  }

  viewHC(id: string) { this.router.navigate(['/clinical', id]); }

  firmar(id: string) {
    if (confirm('¿Firmar digitalmente esta historia clínica?')) {
      this.clinicalService.firmar(id);
      this.all = this.clinicalService.getAll();
      this.applyFilters();
    }
  }
}
