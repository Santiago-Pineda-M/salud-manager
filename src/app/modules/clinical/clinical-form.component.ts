import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ClinicalService } from '../../core/services/clinical.service';
import { PatientService } from '../../core/services/patient.service';
import { PermissionsService } from '../../core/services/permissions.service';
import { Patient } from '../../core/models/patient.model';
import { MOCK_CIE10, MOCK_CUPS } from '../../core/services/mock-data';

@Component({
  selector: 'app-clinical-form',
  template: `
    <div class="card" style="max-width:900px">
      <div class="card-header"><h5>Nueva Historia Clínica</h5></div>
      <div class="card-body">
        <div class="grid-2 mb-16">
          <div class="form-group">
            <label>Paciente *</label>
            <select class="form-control" [(ngModel)]="hc.pacienteId" (change)="onPatientChange()">
              <option value="">Seleccionar paciente</option>
              <option *ngFor="let p of patients" [value]="p.id">{{ p.nombre }} {{ p.apellido }} - {{ p.numeroDocumento }}</option>
            </select>
          </div>
          <div class="form-group">
            <label>Médico *</label>
            <select class="form-control" [(ngModel)]="hc.medicoNombre">
              <option value="">Seleccionar médico</option>
              <option value="Dr. Juan Pérez">Dr. Juan Pérez - Medicina General</option>
              <option value="Dra. María González">Dra. María González - Pediatría</option>
            </select>
          </div>
          <div class="form-group"><label>Fecha de Atención</label><input type="date" class="form-control" [(ngModel)]="hc.fechaAtencion"></div>
          <div class="form-group"><label>Tipo de Consulta</label>
            <select class="form-control" [(ngModel)]="hc.tipoConsulta">
              <option value="consulta_inicial">Consulta Inicial</option><option value="control">Control</option>
              <option value="urgencia">Urgencia</option><option value="telemedicina">Telemedicina</option>
            </select>
          </div>
        </div>

        <div class="form-group mb-16">
          <label>Motivo de Consulta *</label>
          <textarea class="form-control" [(ngModel)]="hc.motivoConsulta" rows="2"></textarea>
        </div>

        <div class="form-group mb-16">
          <label>Subjetivo (Anamnesis)</label>
          <textarea class="form-control" [(ngModel)]="hc.subjetivo" rows="3" placeholder="Refiere el paciente..."></textarea>
        </div>

        <div class="form-group mb-16">
          <label>Objetivo (Examen Físico)</label>
          <textarea class="form-control" [(ngModel)]="hc.objetivo" rows="3" placeholder="Se encontró..."></textarea>
        </div>

        <h6 class="mb-8">Signos Vitales</h6>
        <div class="grid-3 mb-16">
          <div class="form-group"><label>Presión Arterial</label><input type="text" class="form-control" [(ngModel)]="hc.signosVitales.presionArterial" placeholder="120/80"></div>
          <div class="form-group"><label>Frec. Cardíaca (lpm)</label><input type="number" class="form-control" [(ngModel)]="hc.signosVitales.frecuenciaCardiaca"></div>
          <div class="form-group"><label>Frec. Respiratoria (rpm)</label><input type="number" class="form-control" [(ngModel)]="hc.signosVitales.frecuenciaRespiratoria"></div>
          <div class="form-group"><label>Temperatura (°C)</label><input type="number" class="form-control" [(ngModel)]="hc.signosVitales.temperatura"></div>
          <div class="form-group"><label>Peso (kg)</label><input type="number" class="form-control" [(ngModel)]="hc.signosVitales.peso" (change)="calcIMC()"></div>
          <div class="form-group"><label>Talla (cm)</label><input type="number" class="form-control" [(ngModel)]="hc.signosVitales.talla" (change)="calcIMC()"></div>
          <div class="form-group"><label>IMC</label><input type="number" class="form-control" [(ngModel)]="hc.signosVitales.imc" readonly></div>
          <div class="form-group"><label>Sat. O₂ (%)</label><input type="number" class="form-control" [(ngModel)]="hc.signosVitales.saturacionOxigeno"></div>
        </div>

        <div class="form-group mb-16">
          <label>Assessment (Impresión Clínica)</label>
          <textarea class="form-control" [(ngModel)]="hc.assessment" rows="2"></textarea>
        </div>

        <div class="grid-2 mb-16">
          <div class="form-group">
            <label>Diagnóstico Principal (CIE-10) *</label>
            <select class="form-control" [(ngModel)]="hc.diagnosticoPrincipalIdx">
              <option value="">Seleccionar diagnóstico</option>
              <option *ngFor="let d of cie10List; let i = index" [value]="i">{{ d.codigo }} - {{ d.descripcion }}</option>
            </select>
          </div>
          <div class="form-group">
            <label>Procedimiento (CUPS)</label>
            <select class="form-control" [(ngModel)]="hc.procedimientoIdx">
              <option value="">Seleccionar procedimiento</option>
              <option *ngFor="let c of cupsList; let i = index" [value]="i">{{ c.codigo }} - {{ c.descripcion }}</option>
            </select>
          </div>
        </div>

        <div class="form-group mb-16">
          <label>Plan de Tratamiento</label>
          <textarea class="form-control" [(ngModel)]="hc.planTratamiento" rows="4" placeholder="1. Medicamento...&#10;2. Exámenes...&#10;3. Control en..."></textarea>
        </div>

        <div class="form-group mb-16">
          <label>Órdenes Médicas (una por línea)</label>
          <textarea class="form-control" [(ngModel)]="ordenesText" rows="3" placeholder="medicamento: Ibuprofeno 400mg c/8h&#10;laboratorio: Radiografía de tórax&#10;remision: Cardiología"></textarea>
        </div>

        <div class="flex-between">
          <button class="btn btn-outline" (click)="goBack()">Cancelar</button>
          <div class="gap-8" style="display:flex" *ngIf="perms.puedeCrear('clinical')">
            <button class="btn btn-warning" (click)="save('borrador')">Guardar Borrador</button>
            <button class="btn btn-primary" (click)="save('completada')"><i class="bi bi-check-lg"></i> Completar y Guardar</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ClinicalFormComponent implements OnInit {
  patients: Patient[] = [];
  cie10List = MOCK_CIE10;
  cupsList = MOCK_CUPS;
  ordenesText = '';

  hc: any = {
    pacienteId: '', medicoNombre: '', fechaAtencion: new Date().toISOString().split('T')[0],
    tipoConsulta: 'consulta_inicial', motivoConsulta: '', subjetivo: '', objetivo: '',
    examenFisico: '', signosVitales: { presionArterial: '', frecuenciaCardiaca: null, frecuenciaRespiratoria: null, temperatura: null, peso: null, talla: null, imc: null, saturacionOxigeno: null },
    assessment: '', diagnosticoPrincipalIdx: '', diagnosticosSecundarios: [], procedimientoIdx: '',
    ordenesMedicas: [], planTratamiento: '', observaciones: '', especialidad: 'Medicina General',
    diagnosticoPrincipal: null, procedimientos: []
  };

  constructor(private route: ActivatedRoute, private router: Router, private clinicalService: ClinicalService, private patientService: PatientService, public perms: PermissionsService) {}

  ngOnInit() {
    this.patients = this.patientService.getAll();
    const patientId = this.route.snapshot.paramMap.get('patientId');
    if (patientId) this.hc.pacienteId = patientId;
  }

  onPatientChange() {
    const p = this.patients.find(p => p.id === this.hc.pacienteId);
    if (p) this.hc.especialidad = 'Medicina General';
  }

  calcIMC() {
    if (this.hc.signosVitales.peso && this.hc.signosVitales.talla) {
      const t = this.hc.signosVitales.talla / 100;
      this.hc.signosVitales.imc = Math.round((this.hc.signosVitales.peso / (t * t)) * 10) / 10;
    }
  }

  save(estado: string) {
    if (!this.hc.pacienteId || !this.hc.medicoNombre || !this.hc.motivoConsulta) {
      alert('Complete paciente, médico y motivo de consulta'); return;
    }
    const p = this.patients.find(p => p.id === this.hc.pacienteId);
    const diag = this.hc.diagnosticoPrincipalIdx !== '' ? this.cie10List[this.hc.diagnosticoPrincipalIdx] : { codigo: 'R69', descripcion: 'Consulta general' };
    const proc = this.hc.procedimientoIdx !== '' ? [this.cupsList[this.hc.procedimientoIdx]] : [{ codigo: '882100', descripcion: 'Consulta general', valor: 50000 }];
    const ordenes = this.ordenesText.split('\n').filter(l => l.trim()).map(l => {
      const parts = l.split(':');
      return { tipo: (parts[0] || 'medicamento').trim() as any, descripcion: (parts[1] || l).trim() };
    });

    this.clinicalService.create({
      tenantId: 'tenant_001', pacienteId: this.hc.pacienteId,
      pacienteNombre: p ? `${p.nombre} ${p.apellido}` : '', pacienteDoc: p?.numeroDocumento || '',
      medicoId: 'u2', medicoNombre: this.hc.medicoNombre, especialidad: this.hc.especialidad,
      fechaAtencion: this.hc.fechaAtencion, tipoConsulta: this.hc.tipoConsulta,
      motivoConsulta: this.hc.motivoConsulta, subjetivo: this.hc.subjetivo,
      objetivo: this.hc.objetivo, examenFisico: this.hc.objetivo,
      signosVitales: this.hc.signosVitales, assessment: this.hc.assessment,
      diagnosticoPrincipal: diag, diagnosticosSecundarios: [],
      procedimientos: proc, ordenesMedicas: ordenes,
      planTratamiento: this.hc.planTratamiento, firmaDigital: false, estado: estado as any
    });
    this.router.navigate(['/clinical']);
  }

  goBack() { this.router.navigate(['/clinical']); }
}
