import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PatientService } from '../../core/services/patient.service';
import { Patient } from '../../core/models/patient.model';
import { PermissionsService } from '../../core/services/permissions.service';

@Component({
  selector: 'app-patients',
  template: `
    <div class="patients-page">
      <div class="flex-between mb-24">
        <h4>Pacientes</h4>
        <button class="btn btn-primary" routerLink="/patients/new" *ngIf="perms.puedeCrear('patients')">
          <i class="bi bi-plus-lg"></i> Nuevo Paciente
        </button>
      </div>

      <div class="card mb-24">
        <div class="filters-bar">
          <div class="filter-group">
            <label>Buscar</label>
            <input type="text" class="form-control" placeholder="Nombre, doc, teléfono, email..." [(ngModel)]="searchTerm" (input)="applyFilters()" style="width:260px">
          </div>
          <div class="filter-group">
            <label>EPS</label>
            <select class="form-control" [(ngModel)]="filterEps" (change)="applyFilters()" style="width:180px">
              <option value="">Todas</option>
              <option *ngFor="let e of epsList" [value]="e">{{ e }}</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Vinculación</label>
            <select class="form-control" [(ngModel)]="filterVinculacion" (change)="applyFilters()" style="width:160px">
              <option value="">Todas</option>
              <option value="contribuido">Contribuido</option>
              <option value="subsidado">Subsidado</option>
              <option value="particular">Particular</option>
              <option value="arl">ARL</option>
              <option value="sis">SIS</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Sexo</label>
            <select class="form-control" [(ngModel)]="filterSexo" (change)="applyFilters()" style="width:120px">
              <option value="">Todos</option>
              <option value="M">Masculino</option>
              <option value="F">Femenino</option>
            </select>
          </div>
          <button class="btn-clear" (click)="clearFilters()" *ngIf="hasActiveFilters()">
            <i class="bi bi-x-lg"></i> Limpiar
          </button>
        </div>
      </div>

      <div class="card">
        <div class="card-body" style="padding:0">
          <div class="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Documento</th>
                  <th>Nombre</th>
                  <th>Edad</th>
                  <th>Sexo</th>
                  <th>Teléfono</th>
                  <th>EPS</th>
                  <th>Vinculación</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                  <tr *ngFor="let p of paginatedPatients">
                  <td>{{ p.tipoDocumento }} {{ p.numeroDocumento }}</td>
                  <td>
                    <strong>{{ p.nombre }} {{ p.apellido }}</strong>
                    <br><small class="text-muted">{{ p.email || 'Sin email' }}</small>
                  </td>
                  <td>{{ calcularEdad(p.fechaNacimiento) }} años</td>
                  <td>{{ p.sexo === 'M' ? 'M' : 'F' }}</td>
                  <td>{{ p.telefono }}</td>
                  <td><span class="badge badge-info">{{ p.eps }}</span></td>
                  <td><span class="badge" [ngClass]="getVinculacionBadge(p.tipoVinculacion)">{{ p.tipoVinculacion | titlecase }}</span></td>
                  <td>
                    <div class="gap-8" style="display:flex">
                      <button class="btn btn-sm btn-outline" (click)="viewPatient(p.id)" title="Ver"><i class="bi bi-eye"></i></button>
                      <button class="btn btn-sm btn-outline" *ngIf="perms.puedeEditar('patients')" (click)="editPatient(p.id)" title="Editar"><i class="bi bi-pencil"></i></button>
                      <button class="btn btn-sm btn-outline" *ngIf="perms.puedeAccion('patients', 'crear_hc_desde_paciente')" (click)="newHistory(p)" title="Nueva HC"><i class="bi bi-journal-plus"></i></button>
                      <button class="btn btn-sm btn-outline-danger" *ngIf="perms.puedeEliminar('patients')" (click)="deletePatient(p)" title="Eliminar"><i class="bi bi-trash"></i></button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <app-pagination [totalItems]="filteredPatients.length" [pageSize]="pageSize" [currentPage]="page" (pageChange)="onPageChange($event)"></app-pagination>
      </div>
      <p class="text-muted mt-16">Total: {{ filteredPatients.length }} pacientes</p>
    </div>
  `,
  styles: [`
    .btn-outline-danger { color: #e53935; border-color: #e53935; }
    .btn-outline-danger:hover { background: #e53935; color: white; }
  `]
})
export class PatientsComponent implements OnInit {
  patients: Patient[] = [];
  filteredPatients: Patient[] = [];
  paginatedPatients: Patient[] = [];
  searchTerm = '';
  filterEps = '';
  filterVinculacion = '';
  filterSexo = '';
  epsList: string[] = [];
  page = 1;
  pageSize = 10;

  constructor(
    private patientService: PatientService,
    private router: Router,
    public perms: PermissionsService
  ) {}

  ngOnInit() {
    this.patients = this.patientService.getAll();
    this.epsList = [...new Set(this.patients.map(p => p.eps))].sort();
    this.filteredPatients = [...this.patients];
    this.updatePagination();
  }

  applyFilters() {
    this.filteredPatients = this.patients.filter(p => {
      const matchText = !this.searchTerm || this.patientService.search(this.searchTerm).some(s => s.id === p.id);
      const matchEps = !this.filterEps || p.eps === this.filterEps;
      const matchVinc = !this.filterVinculacion || p.tipoVinculacion === this.filterVinculacion;
      const matchSexo = !this.filterSexo || p.sexo === this.filterSexo;
      return matchText && matchEps && matchVinc && matchSexo;
    });
    this.page = 1;
    this.updatePagination();
  }

  hasActiveFilters(): boolean {
    return !!(this.searchTerm || this.filterEps || this.filterVinculacion || this.filterSexo);
  }

  clearFilters() {
    this.searchTerm = '';
    this.filterEps = '';
    this.filterVinculacion = '';
    this.filterSexo = '';
    this.applyFilters();
  }

  updatePagination() {
    const start = (this.page - 1) * this.pageSize;
    this.paginatedPatients = this.filteredPatients.slice(start, start + this.pageSize);
  }

  onPageChange(newPage: number) {
    this.page = newPage;
    this.updatePagination();
  }

  calcularEdad(fechaNac: string): number {
    const hoy = new Date();
    const nac = new Date(fechaNac);
    let edad = hoy.getFullYear() - nac.getFullYear();
    const m = hoy.getMonth() - nac.getMonth();
    if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) edad--;
    return edad;
  }

  getVinculacionBadge(tipo: string): string {
    const map: Record<string, string> = {
      contribuido: 'badge-info', subsidado: 'badge-warning', particular: 'badge-success',
      arl: 'badge-danger', sis: 'badge-primary', militar: 'badge-secondary'
    };
    return map[tipo] || 'badge-secondary';
  }

  viewPatient(id: string) { this.router.navigate(['/patients', id]); }
  editPatient(id: string) { this.router.navigate(['/patients', id, 'edit']); }
  newHistory(p: Patient) { this.router.navigate(['/clinical/new', p.id]); }

  deletePatient(p: Patient) {
    if (confirm(`¿Eliminar paciente ${p.nombre} ${p.apellido}?`)) {
      this.patientService.delete(p.id);
      this.patients = this.patientService.getAll();
      this.epsList = [...new Set(this.patients.map(p => p.eps))].sort();
      this.applyFilters();
    }
  }
}
