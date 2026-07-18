import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PatientService } from '../../core/services/patient.service';
import { PermissionsService } from '../../core/services/permissions.service';
import { Patient } from '../../core/models/patient.model';
import { MOCK_CIE10 } from '../../core/services/mock-data';

@Component({
  selector: 'app-patient-form',
  template: `
    <div class="card" style="max-width:800px">
      <div class="card-header">
        <h5>{{ isEdit ? 'Editar Paciente' : 'Nuevo Paciente' }}</h5>
      </div>
      <div class="card-body">
        <div class="grid-2">
          <div class="form-group">
            <label>Tipo de Documento</label>
            <select class="form-control" [(ngModel)]="patient.tipoDocumento">
              <option value="CC">Cédula de Ciudadanía</option>
              <option value="TI">Tarjeta de Identidad</option>
              <option value="RC">Registro Civil</option>
              <option value="CE">Cédula de Extranjería</option>
            </select>
          </div>
          <div class="form-group">
            <label>Número de Documento</label>
            <input type="text" class="form-control" [(ngModel)]="patient.numeroDocumento">
          </div>
          <div class="form-group">
            <label>Nombres</label>
            <input type="text" class="form-control" [(ngModel)]="patient.nombre">
          </div>
          <div class="form-group">
            <label>Apellidos</label>
            <input type="text" class="form-control" [(ngModel)]="patient.apellido">
          </div>
          <div class="form-group">
            <label>Fecha de Nacimiento</label>
            <input type="date" class="form-control" [(ngModel)]="patient.fechaNacimiento">
          </div>
          <div class="form-group">
            <label>Sexo</label>
            <select class="form-control" [(ngModel)]="patient.sexo">
              <option value="M">Masculino</option>
              <option value="F">Femenino</option>
            </select>
          </div>
          <div class="form-group">
            <label>Teléfono</label>
            <input type="text" class="form-control" [(ngModel)]="patient.telefono">
          </div>
          <div class="form-group">
            <label>Email</label>
            <input type="email" class="form-control" [(ngModel)]="patient.email">
          </div>
          <div class="form-group" style="grid-column: 1/-1">
            <label>Dirección</label>
            <input type="text" class="form-control" [(ngModel)]="patient.direccion">
          </div>
          <div class="form-group">
            <label>Ciudad</label>
            <input type="text" class="form-control" [(ngModel)]="patient.ciudad" value="Medellín">
          </div>
          <div class="form-group">
            <label>Departamento</label>
            <input type="text" class="form-control" [(ngModel)]="patient.departamento" value="Antioquia">
          </div>
          <div class="form-group">
            <label>Tipo de Vinculación</label>
            <select class="form-control" [(ngModel)]="patient.tipoVinculacion">
              <option value="contribuido">Contribuido</option>
              <option value="subsidado">Subsidado</option>
              <option value="particular">Particular</option>
              <option value="arl">ARL</option>
              <option value="sis">SIS</option>
            </select>
          </div>
          <div class="form-group">
            <label>EPS</label>
            <input type="text" class="form-control" [(ngModel)]="patient.eps" placeholder="Ej: SURA, Nueva EPS">
          </div>
          <div class="form-group">
            <label>Tipo de Sangre</label>
            <select class="form-control" [(ngModel)]="patient.tipoSangre">
              <option value="">Seleccionar</option>
              <option *ngFor="let t of ['O+','O-','A+','A-','B+','B-','AB+','AB-']" [value]="t">{{ t }}</option>
            </select>
          </div>
          <div class="form-group">
            <label>Contacto de Emergencia</label>
            <input type="text" class="form-control" [(ngModel)]="patient.contactoEmergencia">
          </div>
          <div class="form-group">
            <label>Tel. Emergencia</label>
            <input type="text" class="form-control" [(ngModel)]="patient.telefonoEmergencia">
          </div>
        </div>
        <div class="flex-between mt-16">
          <button class="btn btn-outline" (click)="cancel()">Cancelar</button>
          <button class="btn btn-primary" (click)="save()" *ngIf="isEdit ? perms.puedeEditar('patients') : perms.puedeCrear('patients')">
            <i class="bi bi-check-lg"></i> {{ isEdit ? 'Actualizar' : 'Guardar' }}
          </button>
        </div>
      </div>
    </div>
  `
})
export class PatientFormComponent implements OnInit {
  isEdit = false;
  patientId = '';
  patient: Partial<Patient> = {
    tipoDocumento: 'CC', numeroDocumento: '', nombre: '', apellido: '',
    fechaNacimiento: '', sexo: 'M', telefono: '', email: '', direccion: '',
    ciudad: 'Medellín', departamento: 'Antioquia', tipoVinculacion: 'contribuido',
    eps: '', tipoSangre: '', contactoEmergencia: '', telefonoEmergencia: '',
    alergias: [], activo: true, tenantId: 'tenant_001'
  };

  constructor(private route: ActivatedRoute, private router: Router, private patientService: PatientService, public perms: PermissionsService) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.patientId = id;
      const existing = this.patientService.getById(id);
      if (existing) this.patient = { ...existing };
    }
  }

  save() {
    if (!this.patient.nombre || !this.patient.apellido || !this.patient.numeroDocumento) {
      alert('Por favor complete los campos obligatorios: Nombre, Apellido y Documento');
      return;
    }
    if (this.isEdit) {
      this.patientService.update(this.patientId, this.patient);
    } else {
      this.patientService.create(this.patient as any);
    }
    this.router.navigate(['/patients']);
  }

  cancel() { this.router.navigate(['/patients']); }
}
