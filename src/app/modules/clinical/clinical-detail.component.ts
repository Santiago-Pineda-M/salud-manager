import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ClinicalService } from '../../core/services/clinical.service';
import { PermissionsService } from '../../core/services/permissions.service';

@Component({
  selector: 'app-clinical-detail',
  template: `
    <div *ngIf="hc">
      <div class="flex-between mb-24">
        <div>
          <h3>Historia Clínica - {{ hc.pacienteNombre }}</h3>
          <p class="text-muted">{{ hc.fechaAtencion }} · {{ hc.medicoNombre }} · {{ hc.especialidad }}</p>
        </div>
        <div class="gap-8" style="display:flex">
          <span class="badge" [ngClass]="hc.estado === 'firmada' ? 'badge-success' : 'badge-warning'" style="font-size:0.85rem; padding:8px 16px">
            <i class="bi" [ngClass]="hc.estado === 'firmada' ? 'bi-check-circle' : 'bi-clock'"></i> {{ hc.estado | titlecase }}
          </span>
          <button class="btn btn-primary" *ngIf="perms.puedeAccion('clinical', 'firmar')" (click)="signHC()"><i class="bi bi-pen"></i> Firmar</button>
          <button class="btn btn-outline" (click)="goBack()"><i class="bi bi-arrow-left"></i> Volver</button>
        </div>
      </div>

      <div class="grid-2 mb-24">
        <div class="card">
          <div class="card-header"><h5>Datos de la Atención</h5></div>
          <div class="card-body">
            <p><strong>Paciente:</strong> {{ hc.pacienteNombre }}</p>
            <p><strong>Documento:</strong> {{ hc.pacienteDoc }}</p>
            <p><strong>Fecha:</strong> {{ hc.fechaAtencion }}</p>
            <p><strong>Médico:</strong> {{ hc.medicoNombre }}</p>
            <p><strong>Tipo Consulta:</strong> {{ hc.tipoConsulta | titlecase }}</p>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><h5>Signos Vitales</h5></div>
          <div class="card-body">
            <div class="grid-3">
              <div><strong>PA:</strong> {{ hc.signosVitales.presionArterial || 'N/A' }}</div>
              <div><strong>FC:</strong> {{ hc.signosVitales.frecuenciaCardiaca || 'N/A' }} lpm</div>
              <div><strong>FR:</strong> {{ hc.signosVitales.frecuenciaRespiratoria || 'N/A' }} rpm</div>
              <div><strong>Temp:</strong> {{ hc.signosVitales.temperatura || 'N/A' }} °C</div>
              <div><strong>Peso:</strong> {{ hc.signosVitales.peso || 'N/A' }} kg</div>
              <div><strong>Talla:</strong> {{ hc.signosVitales.talla || 'N/A' }} cm</div>
              <div><strong>IMC:</strong> {{ hc.signosVitales.imc || 'N/A' }}</div>
              <div><strong>SatO₂:</strong> {{ hc.signosVitales.saturacionOxigeno || 'N/A' }}%</div>
            </div>
          </div>
        </div>
      </div>

      <div class="card mb-24">
        <div class="card-header"><h5>Consulta - SOAP</h5></div>
        <div class="card-body">
          <div class="mb-16"><strong>Motivo de Consulta:</strong><p>{{ hc.motivoConsulta }}</p></div>
          <div class="mb-16"><strong>Subjetivo:</strong><p>{{ hc.subjetivo }}</p></div>
          <div class="mb-16"><strong>Objetivo:</strong><p>{{ hc.objetivo }}</p></div>
          <div class="mb-16"><strong>Assessment:</strong><p>{{ hc.assessment }}</p></div>
          <div><strong>Plan de Tratamiento:</strong><p style="white-space:pre-line">{{ hc.planTratamiento }}</p></div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header"><h5>Diagnósticos</h5></div>
          <div class="card-body">
            <div><span class="badge badge-danger" style="font-size:0.85rem">{{ hc.diagnosticoPrincipal.codigo }}</span> {{ hc.diagnosticoPrincipal.descripcion }}</div>
            <div *ngFor="let d of hc.diagnosticosSecundarios" class="mt-16">
              <span class="badge badge-warning">{{ d.codigo }}</span> {{ d.descripcion }}
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><h5>Procedimientos</h5></div>
          <div class="card-body">
            <div *ngFor="let p of hc.procedimientos">
              <span class="badge badge-info">{{ p.codigo }}</span> {{ p.descripcion }}
              <span class="text-muted"> - {{ formatCurrency(p.valor) }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="card mt-16" *ngIf="hc.ordenesMedicas && hc.ordenesMedicas.length > 0">
        <div class="card-header"><h5>Órdenes Médicas</h5></div>
        <div class="card-body">
          <div *ngFor="let o of hc.ordenesMedicas" style="margin-bottom:8px">
            <span class="badge badge-secondary">{{ o.tipo | titlecase }}</span> {{ o.descripcion }}
            <span *ngIf="o.indicaciones" class="text-muted"> - {{ o.indicaciones }}</span>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ClinicalDetailComponent implements OnInit {
  hc: any;

  constructor(private route: ActivatedRoute, private router: Router, private clinicalService: ClinicalService, public perms: PermissionsService) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.hc = this.clinicalService.getById(id);
  }

  formatCurrency(v: number): string {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(v);
  }

  goBack() { this.router.navigate(['/clinical']); }

  signHC() {
    if (this.hc && confirm('¿Firmar digitalmente esta historia clínica?')) {
      this.clinicalService.firmar(this.hc.id);
      this.hc.estado = 'firmada';
    }
  }
}
