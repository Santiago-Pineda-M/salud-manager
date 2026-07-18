import { Component } from '@angular/core';
import { StorageService } from '../../core/services/storage.service';
import { PermissionsService } from '../../core/services/permissions.service';
import { MOCK_TENANT } from '../../core/services/mock-data';

@Component({
  selector: 'app-settings',
  template: `
    <div>
      <h4 class="mb-24">Configuración del Sistema</h4>

      <div class="grid-2">
        <div class="card">
          <div class="card-header"><h5>Datos de la Institución</h5></div>
          <div class="card-body">
            <p><strong>Razón Social:</strong> {{ tenant.razonSocial }}</p>
            <p><strong>NIT:</strong> {{ tenant.nit }}</p>
            <p><strong>Nombre Comercial:</strong> {{ tenant.nombreComercial }}</p>
            <p><strong>Resolución Habilitación:</strong> {{ tenant.resolucionHabilitacion }}</p>
            <p><strong>Dirección:</strong> {{ tenant.direccion }}</p>
            <p><strong>Teléfono:</strong> {{ tenant.telefono }}</p>
            <p><strong>Ciudad:</strong> {{ tenant.ciudad }}, {{ tenant.departamento }}</p>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h5>Configuración Facturación Electrónica</h5></div>
          <div class="card-body">
            <p><strong>Prefijo:</strong> {{ tenant.configFacturacion.prefijo }}</p>
            <p><strong>Rango:</strong> {{ tenant.configFacturacion.rangoInicial }} - {{ tenant.configFacturacion.rangoFinal }}</p>
            <p><strong>Resolución DIAN:</strong> {{ tenant.configFacturacion.resolucionDIAN }}</p>
            <p><strong>Fecha Resolución:</strong> {{ tenant.configFacturacion.fechaResolucion }}</p>
            <p><strong>Ambiente:</strong> <span class="badge badge-warning">{{ tenant.configFacturacion.tipoAmbiente | titlecase }}</span></p>
            <p><strong>Manual Tarifario:</strong> {{ tenant.configFacturacion.manualTarifario }}</p>
            <p><strong>Multiplicador:</strong> {{ tenant.configFacturacion.multiplicador }}x</p>
          </div>
        </div>
      </div>

      <div class="card mt-16">
        <div class="card-header"><h5>Gestión de Datos (Demo)</h5></div>
        <div class="card-body">
          <p class="text-muted mb-16">Todos los datos se almacenan localmente en el navegador (localStorage). Puede exportar o eliminar los datos de prueba.</p>
          <div class="gap-8" style="display:flex" *ngIf="perms.puedeEliminar('settings')">
            <button class="btn btn-primary" (click)="exportData()"><i class="bi bi-download"></i> Exportar Datos</button>
            <button class="btn btn-danger" (click)="clearData()"><i class="bi bi-trash"></i> Limpiar Todos los Datos</button>
            <button class="btn btn-warning" (click)="reloadData()"><i class="bi bi-arrow-clockwise"></i> Recargar Datos Demo</button>
          </div>
        </div>
      </div>

      <div class="card mt-16">
        <div class="card-header"><h5>Información del Sistema</h5></div>
        <div class="card-body">
          <div class="grid-3">
            <div><strong>Versión:</strong> 1.0.0-Demo</div>
            <div><strong>Base de datos:</strong> localStorage (Navegador)</div>
            <div><strong>Backend:</strong> Simulado (Frontend Only)</div>
            <div><strong>Normativa:</strong> Res. 3100, 2275, 1888</div>
            <div><strong>Facturación:</strong> DIAN FEV (Simulada)</div>
            <div><strong>Interoperabilidad:</strong> HL7 FHIR (Mock)</div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class SettingsComponent {
  tenant = MOCK_TENANT;

  constructor(private storage: StorageService, public perms: PermissionsService) {}

  exportData() {
    const data: Record<string, any> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('saludmanager_')) {
        data[key] = JSON.parse(localStorage.getItem(key) || '{}');
      }
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `saludmanager_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  clearData() {
    if (confirm('¿Está seguro de eliminar TODOS los datos? Esta acción no se puede deshacer.')) {
      this.storage.clearAll();
      location.reload();
    }
  }

  reloadData() {
    this.storage.clear();
    location.reload();
  }
}
