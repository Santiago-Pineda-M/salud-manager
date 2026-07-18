import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { BillingService } from '../../core/services/billing.service';
import { PatientService } from '../../core/services/patient.service';
import { PermissionsService } from '../../core/services/permissions.service';
import { Invoice, Gloss } from '../../core/models/billing.model';

@Component({
  selector: 'app-billing',
  template: `
    <div>
      <div class="flex-between mb-24">
        <h4>Facturación Electrónica</h4>
        <button class="btn btn-primary" (click)="showNewInvoice = true" *ngIf="perms.puedeCrear('billing')">
          <i class="bi bi-plus-lg"></i> Nueva Factura
        </button>
      </div>

      <div class="stats-grid mb-24">
        <div class="stat-card"><div class="stat-icon blue"><i class="bi bi-receipt"></i></div><div><div class="stat-value">{{ stats.totalFacturas }}</div><div class="stat-label">Total Facturas</div></div></div>
        <div class="stat-card green"><div class="stat-icon green"><i class="bi bi-check-circle"></i></div><div><div class="stat-value">{{ formatCurrency(stats.totalFacturado) }}</div><div class="stat-label">Total Facturado</div></div></div>
        <div class="stat-card yellow"><div class="stat-icon yellow"><i class="bi bi-clock-history"></i></div><div><div class="stat-value">{{ formatCurrency(stats.porCobrar) }}</div><div class="stat-label">Por Cobrar</div></div></div>
        <div class="stat-card red"><div class="stat-icon red"><i class="bi bi-exclamation-triangle"></i></div><div><div class="stat-value">{{ formatCurrency(stats.totalGlosado) }}</div><div class="stat-label">Glosado</div></div></div>
      </div>

      <div class="card mb-24">
        <div class="filters-bar">
          <div class="filter-group">
            <label>Buscar Paciente</label>
            <input type="text" class="form-control" placeholder="Nombre paciente..." [(ngModel)]="searchPaciente" (input)="applyFilters()" style="width:200px">
          </div>
          <div class="filter-group">
            <label>Estado</label>
            <select class="form-control" [(ngModel)]="filterEstado" (change)="applyFilters()" style="width:150px">
              <option value="">Todos</option>
              <option value="emitida">Emitida</option>
              <option value="pagada">Pagada</option>
              <option value="anulada">Anulada</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Vista</label>
            <select class="form-control" [(ngModel)]="view" (change)="applyFilters()" style="width:140px">
              <option value="facturas">Facturas</option>
              <option value="glosas" *ngIf="perms.puedeAccion('billing', 'gestionar_glosas')">Glosas</option>
            </select>
          </div>
          <div class="filter-group">
            <label>Desde</label>
            <input type="date" class="form-control" [(ngModel)]="fechaDesde" (input)="applyFilters()" style="width:160px">
          </div>
          <div class="filter-group">
            <label>Hasta</label>
            <input type="date" class="form-control" [(ngModel)]="fechaHasta" (input)="applyFilters()" style="width:160px">
          </div>
          <button class="btn-clear" (click)="clearFilters()" *ngIf="hasActiveFilters()">
            <i class="bi bi-x-lg"></i> Limpiar
          </button>
        </div>
      </div>

      <!-- Facturas -->
      <div class="card" *ngIf="view === 'facturas'">
        <div class="card-body" style="padding:0">
          <table>
            <thead><tr><th>Número</th><th>Fecha</th><th>Paciente</th><th>EPS</th><th>Subtotal</th><th>IVA</th><th>Total</th><th>Estado</th><th>DIAN</th><th>Acciones</th></tr></thead>
            <tbody>
              <tr *ngFor="let f of paginatedInvoices">
                <td><strong>{{ f.prefijo }}-{{ f.numero }}</strong></td>
                <td>{{ f.fechaEmision | date:'dd/MM/yyyy' }}</td>
                <td>{{ f.pacienteNombre }}</td>
                <td>{{ f.epsDestino || 'Particular' }}</td>
                <td>{{ formatCurrency(f.subtotal) }}</td>
                <td>{{ formatCurrency(f.iva) }}</td>
                <td><strong>{{ formatCurrency(f.total) }}</strong></td>
                <td><span class="badge" [ngClass]="getFacturaBadge(f.estado)">{{ f.estado | titlecase }}</span></td>
                <td><span class="badge badge-success" *ngIf="f.dianResponse?.estado === 'aceptado'">ACEPTADO</span></td>
                <td>
                  <div class="gap-8" style="display:flex">
                    <button class="btn btn-sm btn-outline" (click)="viewInvoice(f.id)"><i class="bi bi-eye"></i></button>
                    <button class="btn btn-sm btn-success" *ngIf="perms.puedeAccion('billing', 'registrar_pago') && f.estado === 'emitida'" (click)="pay(f.id)"><i class="bi bi-cash"></i></button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <app-pagination *ngIf="view === 'facturas'" [totalItems]="filteredInvoices.length" [pageSize]="pageSize" [currentPage]="pageFacturas" (pageChange)="onPageFacturasChange($event)"></app-pagination>

      <!-- Glosas -->
      <div class="card" *ngIf="view === 'glosas'">
        <div class="card-body" style="padding:0">
          <table>
            <thead><tr><th>Factura</th><th>Paciente</th><th>Código</th><th>Descripción</th><th>Valor</th><th>Estado</th><th>Fecha Respuesta</th><th>Acciones</th></tr></thead>
            <tbody>
              <tr *ngFor="let g of paginatedGlosses">
                <td><strong>{{ g.prefijoFactura }}-{{ g.numeroFactura }}</strong></td>
                <td>{{ g.pacienteNombre }}</td>
                <td><span class="badge badge-danger">{{ g.codigoGlosa }}</span></td>
                <td>{{ g.descripcionGlosa }}</td>
                <td><strong class="text-danger">{{ formatCurrency(g.valorGlosado) }}</strong></td>
                <td><span class="badge" [ngClass]="getGlosaBadge(g.estado)">{{ g.estado | titlecase }}</span></td>
                <td>{{ g.fechaRespuesta ? (g.fechaRespuesta | date:'dd/MM/yyyy') : 'Pendiente' }}</td>
                <td>
                  <button class="btn btn-sm btn-success" *ngIf="perms.puedeAccion('billing', 'gestionar_glosas') && g.estado === 'pendiente'" (click)="resolverGlosa(g.id)">Resolver</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <app-pagination *ngIf="view === 'glosas'" [totalItems]="filteredGlosses.length" [pageSize]="pageSize" [currentPage]="pageGlosses" (pageChange)="onPageGlossesChange($event)"></app-pagination>

      <!-- Modal Nueva Factura -->
      <div class="modal-overlay" *ngIf="showNewInvoice" (click)="showNewInvoice = false">
        <div class="modal-content" style="max-width:700px" (click)="$event.stopPropagation()">
          <div class="modal-header"><h5>Generar Factura Electrónica (FEV)</h5><button class="btn btn-sm btn-outline" (click)="showNewInvoice = false"><i class="bi bi-x"></i></button></div>
          <div class="modal-body">
            <div class="grid-2">
              <div class="form-group"><label>Paciente *</label>
                <select class="form-control" [(ngModel)]="newInvoice.pacienteId" (change)="onPatientInvChange()">
                  <option value="">Seleccionar</option>
                  <option *ngFor="let p of patients" [value]="p.id">{{ p.nombre }} {{ p.apellido }}</option>
                </select>
              </div>
              <div class="form-group"><label>Tipo Factura</label>
                <select class="form-control" [(ngModel)]="newInvoice.tipoFactura">
                  <option value="eps">EPS</option><option value="particular">Particular</option><option value="arl">ARL</option>
                </select>
              </div>
              <div class="form-group"><label>EPS Destino</label><input type="text" class="form-control" [(ngModel)]="newInvoice.epsDestino" placeholder="Ej: SURA"></div>
              <div class="form-group"><label>Manual Tarifario</label>
                <select class="form-control" [(ngModel)]="newInvoice.manualTarifario">
                  <option value="ISS2000">ISS2000</option><option value="SOAT">SOAT</option><option value="propio">Propio</option>
                </select>
              </div>
            </div>
            <h6 class="mt-16 mb-8">Detalle de Servicios</h6>
            <div *ngFor="let d of newInvoice.detalle; let i = index" class="grid-3 mb-8" style="align-items:end">
              <div class="form-group"><label>Servicio</label>
                <select class="form-control" [(ngModel)]="d.codigoCups" (change)="onServicioChange(i)">
                  <option value="">Seleccionar</option>
                  <option *ngFor="let c of cupsList" [value]="c.codigo">{{ c.descripcion }}</option>
                </select>
              </div>
              <div class="form-group"><label>Cantidad</label><input type="number" class="form-control" [(ngModel)]="d.cantidad"></div>
              <div class="form-group"><label>Valor</label>
                <div class="flex gap-8">
                  <input type="number" class="form-control" [(ngModel)]="d.valorUnitario">
                  <button class="btn btn-sm btn-danger" (click)="removeDetalle(i)"><i class="bi bi-trash"></i></button>
                </div>
              </div>
            </div>
            <button class="btn btn-sm btn-outline" (click)="addDetalle()"><i class="bi bi-plus"></i> Agregar servicio</button>
            <div class="text-right mt-16">
              <strong>Subtotal: {{ formatCurrency(calcSubtotal()) }}</strong> |
              <strong>IVA: {{ formatCurrency(calcIva()) }}</strong> |
              <strong>Total: {{ formatCurrency(calcTotal()) }}</strong>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" (click)="showNewInvoice = false">Cancelar</button>
            <button class="btn btn-primary" (click)="createInvoice()"><i class="bi bi-send"></i> Generar Factura Electrónica</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class BillingComponent implements OnInit {
  view = 'facturas';
  filterEstado = '';
  searchPaciente = '';
  fechaDesde = '';
  fechaHasta = '';
  allInvoices: Invoice[] = [];
  filteredInvoices: Invoice[] = [];
  paginatedInvoices: Invoice[] = [];
  filteredGlosses: Gloss[] = [];
  paginatedGlosses: Gloss[] = [];
  glosses: Gloss[] = [];
  patients: any[] = [];
  stats: any = {};
  showNewInvoice = false;
  pageFacturas = 1;
  pageGlosses = 1;
  pageSize = 10;
  cupsList = [{ codigo: '882100', descripcion: 'Consulta medicina general', valor: 20000 }, { codigo: '882201', descripcion: 'Consulta pediatría', valor: 22000 }, { codigo: '881301', descripcion: 'Electrocardiograma', valor: 25000 }, { codigo: '881401', descripcion: 'Radiografía simple', valor: 30000 }, { codigo: '882701', descripcion: 'Ecografía general', valor: 45000 }];

  newInvoice: any = { pacienteId: '', tipoFactura: 'eps', epsDestino: '', manualTarifario: 'ISS2000', detalle: [{ codigoCups: '', descripcion: '', cantidad: 1, valorUnitario: 20000, diagnosticoCie10: 'R69' }] };

  constructor(
    private billingService: BillingService,
    private patientService: PatientService,
    private router: Router,
    public perms: PermissionsService
  ) {}

  ngOnInit() {
    this.patients = this.patientService.getAll();
    this.glosses = this.billingService.getAllGlosses();
    this.allInvoices = this.billingService.getAllInvoices();
    this.stats = this.billingService.getEstadisticas();
    this.applyFilters();
  }

  applyFilters() {
    if (this.view === 'facturas') {
      this.filteredInvoices = this.allInvoices.filter(f => {
        const matchPaciente = !this.searchPaciente || f.pacienteNombre.toLowerCase().includes(this.searchPaciente.toLowerCase());
        const matchEstado = !this.filterEstado || f.estado === this.filterEstado;
        const matchDesde = !this.fechaDesde || f.fechaEmision >= this.fechaDesde;
        const matchHasta = !this.fechaHasta || f.fechaEmision <= this.fechaHasta;
        return matchPaciente && matchEstado && matchDesde && matchHasta;
      });
      this.pageFacturas = 1;
      this.updatePaginationFacturas();
    }
    if (this.view === 'glosas') {
      this.filteredGlosses = this.glosses.filter(g => {
        const matchPaciente = !this.searchPaciente || g.pacienteNombre.toLowerCase().includes(this.searchPaciente.toLowerCase());
        return matchPaciente;
      });
      this.pageGlosses = 1;
      this.updatePaginationGlosses();
    }
  }

  hasActiveFilters(): boolean {
    return !!(this.searchPaciente || this.filterEstado || this.fechaDesde || this.fechaHasta);
  }

  clearFilters() {
    this.searchPaciente = '';
    this.filterEstado = '';
    this.fechaDesde = '';
    this.fechaHasta = '';
    this.applyFilters();
  }

  updatePaginationFacturas() {
    const start = (this.pageFacturas - 1) * this.pageSize;
    this.paginatedInvoices = this.filteredInvoices.slice(start, start + this.pageSize);
  }

  updatePaginationGlosses() {
    const start = (this.pageGlosses - 1) * this.pageSize;
    this.paginatedGlosses = this.filteredGlosses.slice(start, start + this.pageSize);
  }

  onPageFacturasChange(newPage: number) {
    this.pageFacturas = newPage;
    this.updatePaginationFacturas();
  }

  onPageGlossesChange(newPage: number) {
    this.pageGlosses = newPage;
    this.updatePaginationGlosses();
  }

  onPatientInvChange() {
    const p = this.patients.find(p => p.id === this.newInvoice.pacienteId);
    if (p) this.newInvoice.epsDestino = p.eps;
  }

  onServicioChange(i: number) {
    const c = this.cupsList.find(c => c.codigo === this.newInvoice.detalle[i].codigoCups);
    if (c) { this.newInvoice.detalle[i].descripcion = c.descripcion; this.newInvoice.detalle[i].valorUnitario = c.valor; }
  }

  addDetalle() { this.newInvoice.detalle.push({ codigoCups: '', descripcion: '', cantidad: 1, valorUnitario: 0, diagnosticoCie10: 'R69' }); }
  removeDetalle(i: number) { this.newInvoice.detalle.splice(i, 1); }

  calcSubtotal() { return this.newInvoice.detalle.reduce((s: number, d: any) => s + (d.cantidad * d.valorUnitario), 0); }
  calcIva() { return Math.round(this.calcSubtotal() * 0.19); }
  calcTotal() { return this.calcSubtotal() + this.calcIva(); }

  createInvoice() {
    if (!this.newInvoice.pacienteId || this.newInvoice.detalle.length === 0) { alert('Seleccione paciente y agregue servicios'); return; }
    const p = this.patients.find(p => p.id === this.newInvoice.pacienteId);
    this.billingService.createInvoice({
      pacienteId: this.newInvoice.pacienteId, pacienteNombre: p ? `${p.nombre} ${p.apellido}` : '',
      pacienteDoc: p?.numeroDocumento || '', medicoId: 'u2', medicoNombre: 'Dr. Juan Pérez',
      atencionId: 'atencion_demo', tipoFactura: this.newInvoice.tipoFactura,
      epsDestino: this.newInvoice.epsDestino, manualTarifario: this.newInvoice.manualTarifario,
      detalle: this.newInvoice.detalle
    });
    this.allInvoices = this.billingService.getAllInvoices();
    this.stats = this.billingService.getEstadisticas();
    this.applyFilters();
    this.showNewInvoice = false;
    this.newInvoice = { pacienteId: '', tipoFactura: 'eps', epsDestino: '', manualTarifario: 'ISS2000', detalle: [{ codigoCups: '', descripcion: '', cantidad: 1, valorUnitario: 0, diagnosticoCie10: 'R69' }] };
    alert('Factura electrónica generada y validada por DIAN exitosamente');
  }

  viewInvoice(id: string) { this.router.navigate(['/billing', id]); }

  pay(id: string) {
    if (confirm('¿Registrar pago de esta factura?')) {
      this.billingService.registrarPago(id, { monto: 0, metodo: 'transferencia', referencia: 'PAGO-DEMO' });
      this.allInvoices = this.billingService.getAllInvoices();
      this.stats = this.billingService.getEstadisticas();
      this.applyFilters();
    }
  }

  resolverGlosa(id: string) {
    if (confirm('¿Aceptar glosa y registrar respuesta?')) {
      this.billingService.updateGlossEstado(id, 'aceptada', 'Glosa aceptada - Se procede con el descuento');
      this.glosses = this.billingService.getAllGlosses();
      this.applyFilters();
    }
  }

  formatCurrency(v: number): string {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(v || 0);
  }

  getFacturaBadge(e: string): string {
    const m: Record<string, string> = { borrador: 'badge-secondary', emitida: 'badge-info', pagada: 'badge-success', anulada: 'badge-danger', vencida: 'badge-warning' };
    return m[e] || 'badge-secondary';
  }

  getGlosaBadge(e: string): string {
    const m: Record<string, string> = { pendiente: 'badge-warning', aceptada: 'badge-danger', rechazada: 'badge-success', aceptada_parcial: 'badge-info' };
    return m[e] || 'badge-secondary';
  }
}
