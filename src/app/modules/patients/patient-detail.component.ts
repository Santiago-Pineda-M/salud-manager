import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PatientService } from '../../core/services/patient.service';
import { ClinicalService } from '../../core/services/clinical.service';
import { AppointmentService } from '../../core/services/appointment.service';
import { BillingService } from '../../core/services/billing.service';
import { PermissionsService } from '../../core/services/permissions.service';
import { Patient } from '../../core/models/patient.model';

@Component({
  selector: 'app-patient-detail',
  template: `
    <div *ngIf="patient">
      <div class="flex-between mb-24">
        <div>
          <h3>{{ patient.nombre }} {{ patient.apellido }}</h3>
          <p class="text-muted">{{ patient.tipoDocumento }} {{ patient.numeroDocumento }} · {{ patient.eps }}</p>
        </div>
        <div class="gap-8" style="display:flex">
          <button class="btn btn-primary" (click)="newClinical()" *ngIf="perms.puedeCrear('clinical')"><i class="bi bi-journal-plus"></i> Nueva HC</button>
          <button class="btn btn-outline" (click)="goBack()"><i class="bi bi-arrow-left"></i> Volver</button>
        </div>
      </div>

      <div class="grid-3 mb-24">
        <div class="card">
          <div class="card-header"><h5>Datos Personales</h5></div>
          <div class="card-body">
            <p><strong>Fecha Nac:</strong> {{ patient.fechaNacimiento }}</p>
            <p><strong>Sexo:</strong> {{ patient.sexo === 'M' ? 'Masculino' : 'Femenino' }}</p>
            <p><strong>Teléfono:</strong> {{ patient.telefono }}</p>
            <p><strong>Email:</strong> {{ patient.email || 'N/A' }}</p>
            <p><strong>Dirección:</strong> {{ patient.direccion }}</p>
            <p><strong>Tipo Sangre:</strong> {{ patient.tipoSangre || 'N/A' }}</p>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><h5>Afiliación</h5></div>
          <div class="card-body">
            <p><strong>EPS:</strong> {{ patient.eps }}</p>
            <p><strong>Plan:</strong> {{ patient.plan || 'N/A' }}</p>
            <p><strong>Vinculación:</strong> {{ patient.tipoVinculacion | titlecase }}</p>
            <p><strong>Vigencia:</strong> {{ patient.vigencia || 'N/A' }}</p>
            <p><strong>Emergencia:</strong> {{ patient.contactoEmergencia }}</p>
            <p><strong>Tel. Emergencia:</strong> {{ patient.telefonoEmergencia }}</p>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><h5>Alertas Clínicas</h5></div>
          <div class="card-body">
            <div *ngIf="patient.alergias && patient.alergias.length > 0">
              <p class="text-danger font-bold">Alergias:</p>
              <span class="badge badge-danger" *ngFor="let a of patient.alergias" style="margin:2px">{{ a }}</span>
            </div>
            <div *ngIf="!patient.alergias || patient.alergias.length === 0" class="text-muted">
              Sin alergias registradas
            </div>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header"><h5>Historia Clínica</h5></div>
          <div class="card-body" style="padding:0">
            <table>
              <thead><tr><th>Fecha</th><th>Médico</th><th>Diagnóstico</th><th>Acción</th></tr></thead>
              <tbody>
                <tr *ngFor="let hc of historias">
                  <td>{{ hc.fechaAtencion }}</td>
                  <td>{{ hc.medicoNombre }}</td>
                  <td>{{ hc.diagnosticoPrincipal.codigo }} - {{ hc.diagnosticoPrincipal.descripcion }}</td>
                  <td><button class="btn btn-sm btn-outline" (click)="viewHistory(hc.id)"><i class="bi bi-eye"></i></button></td>
                </tr>
                <tr *ngIf="historias.length === 0"><td colspan="4" class="text-center text-muted" style="padding:16px">Sin historias clínicas</td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><h5>Citas Recientes</h5></div>
          <div class="card-body" style="padding:0">
            <table>
              <thead><tr><th>Fecha</th><th>Hora</th><th>Tipo</th><th>Estado</th></tr></thead>
              <tbody>
                <tr *ngFor="let a of citas">
                  <td>{{ a.fecha }}</td>
                  <td>{{ a.horaInicio }}</td>
                  <td>{{ a.tipoCita | titlecase }}</td>
                  <td><span class="badge" [ngClass]="getBadge(a.estado)">{{ a.estado }}</span></td>
                </tr>
                <tr *ngIf="citas.length === 0"><td colspan="4" class="text-center text-muted" style="padding:16px">Sin citas</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `
})
export class PatientDetailComponent implements OnInit {
  patient?: Patient;
  historias: any[] = [];
  citas: any[] = [];

  constructor(
    private route: ActivatedRoute, private router: Router,
    private patientService: PatientService, private clinicalService: ClinicalService,
    private appointmentService: AppointmentService,
    public perms: PermissionsService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.patient = this.patientService.getById(id);
      this.historias = this.clinicalService.getByPaciente(id);
      this.citas = this.appointmentService.getByPaciente(id).slice(0, 5);
    }
  }

  getBadge(estado: string): string {
    const m: Record<string, string> = { programada: 'badge-info', confirmada: 'badge-primary', atendida: 'badge-success', no_asistio: 'badge-danger', cancelada: 'badge-secondary' };
    return m[estado] || 'badge-secondary';
  }

  newClinical() { this.router.navigate(['/clinical/new', this.patient?.id]); }
  viewHistory(id: string) { this.router.navigate(['/clinical', id]); }
  goBack() { this.router.navigate(['/patients']); }
}
