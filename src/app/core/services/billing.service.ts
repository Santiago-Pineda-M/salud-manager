import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { StorageService } from './storage.service';
import { Invoice, Gloss, DetalleFactura } from '../models/billing.model';
import { MOCK_INVOICES, MOCK_GLOSSES } from './mock-data';

@Injectable({ providedIn: 'root' })
export class BillingService {
  private invoicesSubject = new BehaviorSubject<Invoice[]>([]);
  public invoices$: Observable<Invoice[]> = this.invoicesSubject.asObservable();

  private glossesSubject = new BehaviorSubject<Gloss[]>([]);
  public glosses$: Observable<Gloss[]> = this.glossesSubject.asObservable();

  private nextNumber = 1001;

  constructor(private storage: StorageService) {
    this.load();
  }

  private load(): void {
    let invoices = this.storage.get<Invoice[]>('invoices');
    if (!invoices || invoices.length === 0) {
      if (!this.storage.isCleared()) {
        invoices = MOCK_INVOICES;
        this.storage.set('invoices', invoices);
      } else {
        invoices = [];
      }
    }
    this.invoicesSubject.next(invoices);

    let glosses = this.storage.get<Gloss[]>('glosses');
    if (!glosses || glosses.length === 0) {
      if (!this.storage.isCleared()) {
        glosses = MOCK_GLOSSES;
        this.storage.set('glosses', glosses);
      } else {
        glosses = [];
      }
    }
    this.glossesSubject.next(glosses);

    if (invoices.length > 0) {
      const maxNum = Math.max(...invoices.map(i => i.numero));
      this.nextNumber = maxNum + 1;
    }
  }

  getAllInvoices(): Invoice[] {
    return this.invoicesSubject.value;
  }

  getInvoiceById(id: string): Invoice | undefined {
    return this.invoicesSubject.value.find(i => i.id === id);
  }

  getInvoicesByPaciente(pacienteId: string): Invoice[] {
    return this.invoicesSubject.value.filter(i => i.pacienteId === pacienteId);
  }

  getInvoicesByEstado(estado: Invoice['estado']): Invoice[] {
    return this.invoicesSubject.value.filter(i => i.estado === estado);
  }

  generateCUFE(data: string): string {
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    const hex = Math.abs(hash).toString(16).toUpperCase().padStart(16, '0');
    return (hex + hex.split('').reverse().join('')).substring(0, 96).toUpperCase();
  }

  generateQR(cufe: string, fecha: string, valor: number, prefijo: string, numero: number): string {
    return `https://catalogo-vpfe.dian.gov.co/document/validate/${cufe}`;
  }

  createInvoice(data: {
    pacienteId: string;
    pacienteNombre: string;
    pacienteDoc: string;
    medicoId: string;
    medicoNombre: string;
    atencionId: string;
    tipoFactura: Invoice['tipoFactura'];
    epsDestino?: string;
    manualTarifario: Invoice['manualTarifario'];
    detalle: { codigoCups: string; descripcion: string; cantidad: number; valorUnitario: number; diagnosticoCie10: string }[];
    observaciones?: string;
  }): Invoice {
    const prefijo = 'FEV';
    const numero = this.nextNumber++;
    const subtotal = data.detalle.reduce((sum, d) => sum + (d.cantidad * d.valorUnitario), 0);
    const iva = Math.round(subtotal * 0.19);
    const retencion = Math.round(subtotal * 0.025);
    const total = subtotal + iva - retencion;

    const fechaEmision = new Date().toISOString();
    const fechaVencimiento = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    const cufeString = `${prefijo}${numero}${fechaEmision}${total}${data.pacienteDoc}`;
    const cufe = this.generateCUFE(cufeString);
    const qrCode = this.generateQR(cufe, fechaEmision, total, prefijo, numero);

    const xmlFirmado = this.generateXML(prefijo, numero, cufe, data, subtotal, iva, retencion, total, fechaEmision);

    const invoice: Invoice = {
      id: this.storage.generateId(),
      tenantId: 'tenant_001',
      ...data,
      prefijo,
      numero,
      cufe,
      fechaEmision,
      fechaVencimiento,
      subtotal,
      iva,
      retencion,
      descuento: 0,
      total,
      estado: 'emitida',
      manualTarifario: data.manualTarifario,
      observaciones: data.observaciones,
      xmlGenerado: xmlFirmado,
      qrCode,
      dianResponse: {
        estado: 'aceptado',
        mensaje: 'Factura validada exitosamente por la DIAN',
        fechaRespuesta: new Date().toISOString(),
        numeroTransaccion: this.storage.generateId()
      },
      pagos: [],
      createdAt: new Date().toISOString()
    };

    const all = [...this.invoicesSubject.value, invoice];
    this.storage.set('invoices', all);
    this.invoicesSubject.next(all);
    return invoice;
  }

  private generateXML(prefijo: string, numero: number, cufe: string, data: any, subtotal: number, iva: number, retencion: number, total: number, fecha: string): string {
    return `<?xml version="1.0" encoding="UTF-8"?>
<Invoice>
  <ID>${cufe}</ID>
  <IssueDate>${fecha}</IssueDate>
  <InvoiceTypeCode>01</InvoiceTypeCode>
  <DocumentCurrencyCode>COP</DocumentCurrencyCode>
  <LineCountNumeric>${data.detalle.length}</LineCountNumeric>
  <InvoicePeriod>
    <StartDate>${fecha}</StartDate>
    <EndDate>${fecha}</EndDate>
  </InvoicePeriod>
  <AccountingSupplierParty>
    <ID>NIT 900123456-7</ID>
    <Name>IPS SaludManager S.A.S</Name>
  </AccountingSupplierParty>
  <AccountingCustomerParty>
    <ID>${data.pacienteDoc}</ID>
    <Name>${data.pacienteNombre}</Name>
  </AccountingCustomerParty>
  <LegalMonetaryTotal>
    <LineExtensionAmount currencyID="COP">${subtotal}</LineExtensionAmount>
    <TaxExclusiveAmount currencyID="COP">${subtotal}</TaxExclusiveAmount>
    <TaxInclusiveAmount currencyID="COP">${total}</TaxInclusiveAmount>
    <PayableAmount currencyID="COP">${total}</PayableAmount>
  </LegalMonetaryTotal>
  <TaxTotal>
    <TaxAmount currencyID="COP">${iva}</TaxAmount>
    <TaxSubtotal>
      <TaxableAmount currencyID="COP">${subtotal}</TaxableAmount>
      <TaxAmount currencyID="COP">${iva}</TaxAmount>
      <TaxCategory>
        <Percent>19</Percent>
        <TaxScheme>
          <ID>01</ID>
          <Name>IVA</Name>
        </TaxScheme>
      </TaxCategory>
    </TaxSubtotal>
  </TaxTotal>
  <InvoiceLine>
    ${data.detalle.map((d: any) => `
    <Item>
      <Description>${d.descripcion}</Description>
      <StandardItemIdentification>${d.codigoCups}</StandardItemIdentification>
    </Item>
    <InvoicedQuantity unitCode="EA">${d.cantidad}</InvoicedQuantity>
    <LineExtensionAmount currencyID="COP">${d.cantidad * d.valorUnitario}</LineExtensionAmount>
    <Price>
      <PriceAmount currencyID="COP">${d.valorUnitario}</PriceAmount>
    </Price>`).join('')}
  </InvoiceLine>
</Invoice>`;
  }

  updateInvoiceEstado(id: string, estado: Invoice['estado']): Invoice | null {
    const all = this.invoicesSubject.value;
    const idx = all.findIndex(i => i.id === id);
    if (idx === -1) return null;
    all[idx] = { ...all[idx], estado };
    this.storage.set('invoices', all);
    this.invoicesSubject.next([...all]);
    return all[idx];
  }

  registrarPago(invoiceId: string, pago: { monto: number; metodo: string; referencia?: string }): Invoice | null {
    const all = this.invoicesSubject.value;
    const idx = all.findIndex(i => i.id === invoiceId);
    if (idx === -1) return null;
    const nuevoPago = {
      id: this.storage.generateId(),
      fecha: new Date().toISOString(),
      ...pago
    } as any;
    all[idx] = { ...all[idx], pagos: [...all[idx].pagos, nuevoPago], estado: 'pagada' };
    this.storage.set('invoices', all);
    this.invoicesSubject.next([...all]);
    return all[idx];
  }

  getAllGlosses(): Gloss[] {
    return this.glossesSubject.value;
  }

  getGlossById(id: string): Gloss | undefined {
    return this.glossesSubject.value.find(g => g.id === id);
  }

  createGloss(data: Omit<Gloss, 'id' | 'createdAt'>): Gloss {
    const gloss: Gloss = {
      ...data,
      id: this.storage.generateId(),
      createdAt: new Date().toISOString()
    };
    const all = [...this.glossesSubject.value, gloss];
    this.storage.set('glosses', all);
    this.glossesSubject.next(all);
    return gloss;
  }

  updateGlossEstado(id: string, estado: Gloss['estado'], respuesta?: string): Gloss | null {
    const all = this.glossesSubject.value;
    const idx = all.findIndex(g => g.id === id);
    if (idx === -1) return null;
    all[idx] = { ...all[idx], estado, respuesta, fechaRespuesta: new Date().toISOString() };
    this.storage.set('glosses', all);
    this.glossesSubject.next([...all]);
    return all[idx];
  }

  getEstadisticas() {
    const invoices = this.invoicesSubject.value;
    const glosses = this.glossesSubject.value;
    const totalFacturado = invoices.reduce((s, i) => s + i.total, 0);
    const totalPagado = invoices.filter(i => i.estado === 'pagada').reduce((s, i) => s + i.total, 0);
    const totalGlosado = glosses.reduce((s, g) => s + g.valorGlosado, 0);
    return {
      totalFacturas: invoices.length,
      totalFacturado,
      totalPagado,
      porCobrar: totalFacturado - totalPagado,
      totalGlosas: glosses.length,
      totalGlosado,
      facturasPendientes: invoices.filter(i => i.estado === 'emitida').length,
      facturasPagadas: invoices.filter(i => i.estado === 'pagada').length
    };
  }
}
