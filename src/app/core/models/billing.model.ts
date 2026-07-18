export interface Invoice {
  id: string;
  tenantId: string;
  pacienteId: string;
  pacienteNombre: string;
  pacienteDoc: string;
  medicoId: string;
  medicoNombre: string;
  atencionId: string;
  prefijo: string;
  numero: number;
  cufe: string;
  fechaEmision: string;
  fechaVencimiento: string;
  subtotal: number;
  iva: number;
  retencion: number;
  descuento: number;
  total: number;
  estado: 'borrador' | 'emitida' | 'pagada' | 'anulada' | 'vencida';
  tipoFactura: 'eps' | 'particular' | 'arl' | 'prepagada';
  epsDestino?: string;
  manualTarifario: 'ISS2000' | 'SOAT' | 'propio';
  observaciones?: string;
  xmlGenerado?: string;
  qrCode?: string;
  dianResponse?: DianResponse;
  pagos: Pago[];
  createdAt: string;
}

export interface DetalleFactura {
  id: string;
  facturaId: string;
  codigoCups: string;
  descripcion: string;
  cantidad: number;
  valorUnitario: number;
  valorTotal: number;
  diagnosticoCie10: string;
}

export interface DianResponse {
  estado: 'aceptado' | 'rechazado' | 'pendiente' | 'anulado';
  mensaje: string;
  fechaRespuesta: string;
  numeroTransaccion: string;
}

export interface Pago {
  id: string;
  fecha: string;
  monto: number;
  metodo: 'efectivo' | 'tarjeta' | 'transferencia' | 'nequi' | 'daviplata';
  referencia?: string;
}

export interface Gloss {
  id: string;
  tenantId: string;
  facturaId: string;
  prefijoFactura: string;
  numeroFactura: number;
  pacienteNombre: string;
  codigoGlosa: string;
  descripcionGlosa: string;
  valorGlosado: number;
  estado: 'pendiente' | 'aceptada' | 'rechazada' | 'aceptada_parcial' | 'en_revision' | 'resuelta' | 'anulada';
  respuesta?: string;
  soporteDocumento?: string;
  fechaRecepcion: string;
  fechaRespuesta?: string;
  plazoRespuesta: string;
  createdAt: string;
}
