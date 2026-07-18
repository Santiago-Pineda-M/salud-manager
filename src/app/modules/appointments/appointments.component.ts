import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppointmentService } from '../../core/services/appointment.service';
import { PatientService } from '../../core/services/patient.service';
import { AuthService } from '../../core/services/auth.service';
import { PermissionsService } from '../../core/services/permissions.service';
import { Appointment } from '../../core/models/appointment.model';
import { Patient } from '../../core/models/patient.model';

@Component({
  selector: 'app-appointments',
  template: `
    <div>
      <div class="flex-between mb-24">
        <h4>Citas Médicas</h4>
        <button class="btn btn-primary" (click)="showModal = true" *ngIf="perms.puedeCrear('appointments')">
          <i class="bi bi-plus-lg"></i> Nueva Cita
        </button>
      </div>

      <div class="card mb-24">
        <div class="filters-bar">
          <div class="filter-group">
            <label>Paciente</label>
            <input type="text" class="form-control" placeholder="Buscar paciente..." [(ngModel)]="searchPaciente" (input)="filterAppointments()" style="width:200px">
          </div>
          <div class="filter-group">
            <label>Médico</label>
            <select class="form-control" [(ngModel)]="filterMedico" (change)="filterAppointments()" style="width:200px">
              <option value="">Todos</option>
              <option value="Dr. Juan Pérez">Dr. Juan Pérez</option>
              <option value="Dra. María González">Dra. María González</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Tipo Cita</label>
            <select class="form-control" [(ngModel)]="filterTipoCita" (change)="filterAppointments()" style="width:160px">
              <option value="">Todas</option>
              <option value="consulta">Consulta</option>
              <option value="control">Control</option>
              <option value="urgencia">Urgencia</option>
              <option value="telemedicina">Telemedicina</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Estado</label>
            <select class="form-control" [(ngModel)]="filterEstado" (change)="filterAppointments()" style="width:160px">
              <option value="">Todos</option>
              <option value="programada">Programada</option>
              <option value="confirmada">Confirmada</option>
              <option value="en_atencion">En Atención</option>
              <option value="atendida">Atendida</option>
              <option value="no_asistio">No Asistió</option>
              <option value="cancelada">Cancelada</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Desde</label>
            <input type="date" class="form-control" [(ngModel)]="fechaDesde" (change)="filterAppointments()" style="width:160px">
          </div>
          <div class="filter-group">
            <label>Hasta</label>
            <input type="date" class="form-control" [(ngModel)]="fechaHasta" (change)="filterAppointments()" style="width:160px">
          </div>
          <button class="btn-clear" (click)="clearFilters()" *ngIf="hasActiveFilters()">
            <i class="bi bi-x-lg"></i> Limpiar
          </button>
        </div>
      </div>

      <div class="stats-grid mb-24">
        <div class="stat-card"><div class="stat-icon blue"><i class="bi bi-calendar"></i></div><div><div class="stat-value">{{ stats.total }}</div><div class="stat-label">Total Citas</div></div></div>
        <div class="stat-card green"><div class="stat-icon green"><i class="bi bi-check-circle"></i></div><div><div class="stat-value">{{ stats.atendidas }}</div><div class="stat-label">Atendidas</div></div></div>
        <div class="stat-card yellow"><div class="stat-icon yellow"><i class="bi bi-clock"></i></div><div><div class="stat-value">{{ stats.programadas }}</div><div class="stat-label">Pendientes</div></div></div>
        <div class="stat-card red"><div class="stat-icon red"><i class="bi bi-x-circle"></i></div><div><div class="stat-value">{{ stats.noAsistieron }}</div><div class="stat-label">No Asistieron</div></div></div>
      </div>

      <div class="card">
        <div class="card-body" style="padding:0">
          <table>
            <thead><tr><th>Fecha</th><th>Hora</th><th>Paciente</th><th>Médico</th><th>Especialidad</th><th>Tipo</th><th>Estado</th><th>Valor</th><th>Acciones</th></tr></thead>
            <tbody>
              <tr *ngFor="let a of paginatedAppointments">
                <td>{{ a.fecha }}</td>
                <td><strong>{{ a.horaInicio }}</strong> - {{ a.horaFin }}</td>
                <td>{{ a.pacienteNombre }}</td>
                <td>{{ a.medicoNombre }}</td>
                <td>{{ a.especialidad }}</td>
                <td><span class="badge badge-secondary">{{ a.tipoCita | titlecase }}</span></td>
                <td><span class="badge" [ngClass]="getEstadoBadge(a.estado)">{{ formatEstado(a.estado) }}</span></td>
                <td>{{ formatCurrency(a.valorCita) }}</td>
                <td>
                  <select *ngIf="perms.puedeAccion('appointments', 'cambiar_estado')" class="form-control" style="width:130px; padding:4px 8px; font-size:0.75rem" [(ngModel)]="a.estado" (change)="updateEstado(a)">
                    <option value="programada">Programada</option>
                    <option value="confirmada">Confirmada</option>
                    <option value="en_atencion">En Atención</option>
                    <option value="atendida">Atendida</option>
                    <option value="no_asistio">No Asistió</option>
                    <option value="cancelada">Cancelada</option>
                  </select>
                  <span *ngIf="!perms.puedeAccion('appointments', 'cambiar_estado')" class="badge" [ngClass]="getEstadoBadge(a.estado)">{{ formatEstado(a.estado) }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Modal Nueva Cita -->
      <div class="modal-overlay" *ngIf="showModal" (click)="showModal = false">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header"><h5>Nueva Cita</h5><button class="btn btn-sm btn-outline" (click)="showModal = false"><i class="bi bi-x"></i></button></div>
          <div class="modal-body">
            <div class="grid-2">
              <div class="form-group">
                <label>Paciente</label>
                <select class="form-control" [(ngModel)]="newAppt.pacienteId" (change)="onPacienteChange()">
                  <option value="">Seleccionar paciente</option>
                  <option *ngFor="let p of patients" [value]="p.id">{{ p.nombre }} {{ p.apellido }}</option>
                </select>
              </div>
              <div class="form-group">
                <label>Médico</label>
                <select class="form-control" [(ngModel)]="newAppt.medicoNombre">
                  <option value="">Seleccionar médico</option>
                  <option value="Dr. Juan Pérez">Dr. Juan Pérez - Medicina General</option>
                  <option value="Dra. María González">Dra. María González - Pediatría</option>
                </select>
              </div>
              <div class="form-group"><label>Fecha</label><input type="date" class="form-control" [(ngModel)]="newAppt.fecha"></div>
              <div class="form-group"><label>Hora Inicio</label><input type="time" class="form-control" [(ngModel)]="newAppt.horaInicio"></div>
              <div class="form-group"><label>Tipo de Cita</label>
                <select class="form-control" [(ngModel)]="newAppt.tipoCita">
                  <option value="consulta">Consulta</option><option value="control">Control</option>
                  <option value="urgencia">Urgencia</option><option value="telemedicina">Telemedicina</option>
                </select>
              </div>
              <div class="form-group"><label>Valor</label><input type="number" class="form-control" [(ngModel)]="newAppt.valorCita"></div>
              <div class="form-group" style="grid-column:1/-1"><label>Motivo</label><textarea class="form-control" [(ngModel)]="newAppt.motivo"></textarea></div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" (click)="showModal = false">Cancelar</button>
            <button class="btn btn-primary" (click)="createAppt()">Crear Cita</button>
          </div>
        </div>
      </div>

      <app-pagination [totalItems]="filtered.length" [pageSize]="pageSize" [currentPage]="page" (pageChange)="onPageChange($event)"></app-pagination>
    </div>
  `
})
export class AppointmentsComponent implements OnInit {
  all: Appointment[] = [];
  filtered: Appointment[] = [];
  paginatedAppointments: Appointment[] = [];
  patients: Patient[] = [];
  searchPaciente = '';
  filterMedico = '';
  filterTipoCita = '';
  filterEstado = '';
  fechaDesde = '';
  fechaHasta = '';
  showModal = false;
  stats: any = {};
  page = 1;
  pageSize = 10;
  newAppt: any = { pacienteId: '', medicoNombre: '', fecha: '', horaInicio: '08:00', tipoCita: 'consulta', motivo: '', valorCita: 50000 };

  constructor(
    private apptService: AppointmentService,
    private patientService: PatientService,
    private authService: AuthService,
    public perms: PermissionsService
  ) {}

  ngOnInit() {
    this.patients = this.patientService.getAll();
    this.all = this.apptService.getAll();
    if (this.authService.hasRole(['medico'])) {
      this.all = this.all.filter(a => a.medicoId === this.authService.currentUser?.id);
    }
    this.stats = this.apptService.getEstadisticas();
    this.filterAppointments();
  }

  filterAppointments() {
    this.filtered = this.all.filter(a => {
      const matchPaciente = !this.searchPaciente || a.pacienteNombre.toLowerCase().includes(this.searchPaciente.toLowerCase());
      const matchEstado = !this.filterEstado || a.estado === this.filterEstado;
      const matchMedico = !this.filterMedico || a.medicoNombre === this.filterMedico;
      const matchTipo = !this.filterTipoCita || a.tipoCita === this.filterTipoCita;
      const matchDesde = !this.fechaDesde || a.fecha >= this.fechaDesde;
      const matchHasta = !this.fechaHasta || a.fecha <= this.fechaHasta;
      return matchPaciente && matchEstado && matchMedico && matchTipo && matchDesde && matchHasta;
    }).sort((a, b) => a.fecha.localeCompare(b.fecha) || a.horaInicio.localeCompare(b.horaInicio));
    this.page = 1;
    this.updatePagination();
  }

  hasActiveFilters(): boolean {
    return !!(this.searchPaciente || this.filterEstado || this.filterMedico || this.filterTipoCita || this.fechaDesde || this.fechaHasta);
  }

  clearFilters() {
    this.searchPaciente = '';
    this.filterEstado = '';
    this.filterMedico = '';
    this.filterTipoCita = '';
    this.fechaDesde = '';
    this.fechaHasta = '';
    this.filterAppointments();
  }

  updatePagination() {
    const start = (this.page - 1) * this.pageSize;
    this.paginatedAppointments = this.filtered.slice(start, start + this.pageSize);
  }

  onPageChange(newPage: number) {
    this.page = newPage;
    this.updatePagination();
  }

  onPacienteChange() {
    const p = this.patients.find(p => p.id === this.newAppt.pacienteId);
    if (p) this.newAppt.valorCita = 50000;
  }

  createAppt() {
    if (!this.newAppt.pacienteId || !this.newAppt.medicoNombre || !this.newAppt.fecha) {
      alert('Complete paciente, médico y fecha'); return;
    }
    const p = this.patients.find(p => p.id === this.newAppt.pacienteId);
    const med = this.newAppt.medicoNombre;
    const esp = med.includes('Pediatría') ? 'Pediatría' : 'Medicina General';
    this.apptService.create({
      tenantId: 'tenant_001', pacienteId: this.newAppt.pacienteId,
      pacienteNombre: p ? `${p.nombre} ${p.apellido}` : '', medicoId: 'u2', medicoNombre: med,
      especialidad: esp, fecha: this.newAppt.fecha, horaInicio: this.newAppt.horaInicio,
      horaFin: this.newAppt.horaInicio.substring(0, 3) + '30', tipoCita: this.newAppt.tipoCita,
      estado: 'programada', motivo: this.newAppt.motivo, valorCita: this.newAppt.valorCita,
      recordatorioWhatsApp: true, recordatorioEmail: false
    });
    this.all = this.apptService.getAll();
    this.stats = this.apptService.getEstadisticas();
    this.filterAppointments();
    this.updatePagination();
    this.showModal = false;
    this.newAppt = { pacienteId: '', medicoNombre: '', fecha: '', horaInicio: '08:00', tipoCita: 'consulta', motivo: '', valorCita: 50000 };
  }

  updateEstado(a: Appointment) { this.apptService.updateEstado(a.id, a.estado); }

  formatEstado(e: string): string {
    const m: Record<string, string> = { programada: 'Programada', confirmada: 'Confirmada', en_atencion: 'En Atención', atendida: 'Atendida', no_asistio: 'No Asistió', cancelada: 'Cancelada' };
    return m[e] || e;
  }

  getEstadoBadge(e: string): string {
    const m: Record<string, string> = { programada: 'badge-info', confirmada: 'badge-primary', en_atencion: 'badge-warning', atendida: 'badge-success', no_asistio: 'badge-danger', cancelada: 'badge-secondary' };
    return m[e] || 'badge-secondary';
  }

  formatCurrency(v: number): string {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(v);
  }
}
