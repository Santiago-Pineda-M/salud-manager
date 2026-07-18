import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BillingService } from '../../core/services/billing.service';
import { PermissionsService } from '../../core/services/permissions.service';

@Component({
  selector: 'app-invoice-detail',
  template: `
    <div *ngIf="invoice">
      <div class="flex-between mb-24">
        <div>
          <h3>Factura {{ invoice.prefijo }}-{{ invoice.numero }}</h3>
          <p class="text-muted">CUFE: {{ invoice.cufe | slice:0:30 }}...</p>
        </div>
        <button class="btn btn-outline" (click)="goBack()"><i class="bi bi-arrow-left"></i> Volver</button>
      </div>

      <div class="grid-2 mb-24">
        <div class="card">
          <div class="card-header"><h5>Datos de la Factura</h5></div>
          <div class="card-body">
            <p><strong>Paciente:</strong> {{ invoice.pacienteNombre }}</p>
            <p><strong>Documento:</strong> {{ invoice.pacienteDoc }}</p>
            <p><strong>Fecha Emisión:</strong> {{ invoice.fechaEmision | date:'dd/MM/yyyy HH:mm' }}</p>
            <p><strong>Fecha Vencimiento:</strong> {{ invoice.fechaVencimiento | date:'dd/MM/yyyy' }}</p>
            <p><strong>Tipo:</strong> {{ invoice.tipoFactura | titlecase }}</p>
            <p><strong>EPS:</strong> {{ invoice.epsDestino || 'N/A' }}</p>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><h5>Valores</h5></div>
          <div class="card-body">
            <p><strong>Subtotal:</strong> {{ formatCurrency(invoice.subtotal) }}</p>
            <p><strong>IVA (19%):</strong> {{ formatCurrency(invoice.iva) }}</p>
            <p><strong>Retención (2.5%):</strong> -{{ formatCurrency(invoice.retencion) }}</p>
            <hr>
            <p style="font-size:1.2rem"><strong>TOTAL:</strong> <span class="text-success">{{ formatCurrency(invoice.total) }}</span></p>
          </div>
        </div>
      </div>

      <div class="grid-2 mb-24" *ngIf="perms.puedeAccion('billing', 'ver_dian')">
        <div class="card">
          <div class="card-header"><h5>Validación DIAN</h5></div>
          <div class="card-body">
            <div *ngIf="invoice.dianResponse">
              <p><strong>Estado:</strong> <span class="badge badge-success">{{ invoice.dianResponse.estado | titlecase }}</span></p>
              <p><strong>Mensaje:</strong> {{ invoice.dianResponse.mensaje }}</p>
              <p><strong>N° Transacción:</strong> {{ invoice.dianResponse.numeroTransaccion }}</p>
              <p><strong>Fecha:</strong> {{ invoice.dianResponse.fechaRespuesta | date:'dd/MM/yyyy HH:mm' }}</p>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="card-header"><h5>Código QR</h5></div>
          <div class="card-body text-center">
            <div style="background:#f5f5f5; padding:20px; border-radius:8px; margin-bottom:8px">
              <i class="bi bi-qr-code" style="font-size:4rem; color:#333"></i>
            </div>
            <p class="text-muted" style="font-size:0.75rem; word-break:break-all">{{ invoice.qrCode }}</p>
          </div>
        </div>
      </div>

      <div class="card mb-24" *ngIf="perms.puedeAccion('billing', 'ver_xml')">
        <div class="card-header"><h5>XML Generado</h5></div>
        <div class="card-body">
          <pre style="background:#f5f5f5; padding:16px; border-radius:8px; font-size:0.75rem; max-height:300px; overflow:auto">{{ invoice.xmlGenerado }}</pre>
        </div>
      </div>

      <div class="card" *ngIf="invoice.pagos.length > 0">
        <div class="card-header"><h5>Pagos Registrados</h5></div>
        <div class="card-body" style="padding:0">
          <table>
            <thead><tr><th>Fecha</th><th>Monto</th><th>Método</th><th>Referencia</th></tr></thead>
            <tbody>
              <tr *ngFor="let p of invoice.pagos">
                <td>{{ p.fecha | date:'dd/MM/yyyy HH:mm' }}</td>
                <td><strong class="text-success">{{ formatCurrency(p.monto) }}</strong></td>
                <td>{{ p.metodo | titlecase }}</td>
                <td>{{ p.referencia }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class InvoiceDetailComponent implements OnInit {
  invoice: any;

  constructor(private route: ActivatedRoute, private router: Router, private billingService: BillingService, public perms: PermissionsService) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.invoice = this.billingService.getInvoiceById(id);
  }

  formatCurrency(v: number): string {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(v || 0);
  }

  goBack() { this.router.navigate(['/billing']); }
}
