export interface RIPS {
  id: string;
  tenantId: string;
  pacienteId: string;
  pacienteNombre: string;
  pacienteDocumento: string;
  tipoDocumento: string;
  atencionId: string;
  fechaAtencion: string;
  tipoServicio: 'AC' | 'AP' | 'AU' | 'AT' | 'AM' | 'AH' | 'AY' | 'ER' | 'RC';
  codigoServicio: string;
  codigoDiagnostico: string;
  diagnosticoNombre: string;
  valorServicio: number;
  copago: number;
  cuotaModeradora: number;
  valorMensual: number;
  estado: 'generado' | 'validado' | 'enviado' | 'aceptado' | 'rechazado' | 'glosado';
  jsonRIPS: any;
  fechaEnvio?: string;
  observaciones?: string;
  createdAt: string;
}

export interface RIPSConsolidado {
  id: string;
  tenantId: string;
  mes: number;
  anio: number;
  totalRegistros: number;
  servicios: {
    AC: number;
    AP: number;
    AU: number;
    AT: number;
    AM: number;
    AH: number;
    AY: number;
    ER: number;
    RC: number;
  };
  valorTotal: number;
  estado: 'pendiente' | 'consolidado' | 'enviado' | 'aceptado';
  fechaEnvio?: string;
  createdAt: string;
}
