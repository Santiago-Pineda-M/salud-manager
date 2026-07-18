export interface Tenant {
  id: string;
  nit: string;
  razonSocial: string;
  nombreComercial: string;
  resolucionHabilitacion: string;
  direccion: string;
  telefono: string;
  email: string;
  ciudad: string;
  departamento: string;
  logo?: string;
  configFacturacion: ConfigFacturacion;
  activo: boolean;
  createdAt: string;
}

export interface ConfigFacturacion {
  prefijo: string;
  rangoInicial: number;
  rangoFinal: number;
  resolucionDIAN: string;
  fechaResolucion: string;
  claveTecnica: string;
  tipoAmbiente: 'pruebas' | 'produccion';
  manualTarifario: 'ISS2000' | 'SOAT' | 'propio';
  multiplicador: number;
}

export interface CIE10 {
  codigo: string;
  descripcion: string;
}

export interface CUPS {
  codigo: string;
  descripcion: string;
  manual: string;
  valor: number;
}

export interface Especialidad {
  id: string;
  nombre: string;
  codigo: string;
}
