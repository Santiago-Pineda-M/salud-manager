export interface ClinicalHistory {
  id: string;
  tenantId: string;
  pacienteId: string;
  pacienteNombre: string;
  pacienteDoc: string;
  medicoId: string;
  medicoNombre: string;
  especialidad: string;
  fechaAtencion: string;
  tipoConsulta: 'consulta_inicial' | 'control' | 'urgencia' | 'telemedicina' | 'procedimiento';
  motivoConsulta: string;
  subjetivo: string;
  objetivo: string;
  examenFisico: string;
  signosVitales: SignosVitales;
  assessment: string;
  diagnosticoPrincipal: CodigoCIE10;
  diagnosticosSecundarios: CodigoCIE10[];
  procedimientos: CodigoCUPS[];
  ordenesMedicas: OrdenMedica[];
  planTratamiento: string;
  observaciones?: string;
  archivoAdjunto?: string;
  firmaDigital: boolean;
  estado: 'borrador' | 'completada' | 'firmada';
  createdAt: string;
  updatedAt: string;
}

export interface SignosVitales {
  presionArterial?: string;
  frecuenciaCardiaca?: number;
  frecuenciaRespiratoria?: number;
  temperatura?: number;
  peso?: number;
  talla?: number;
  imc?: number;
  saturacionOxigeno?: number;
  glicemia?: number;
}

export interface CodigoCIE10 {
  codigo: string;
  descripcion: string;
}

export interface CodigoCUPS {
  codigo: string;
  descripcion: string;
  valor: number;
}

export interface OrdenMedica {
  tipo: 'medicamento' | 'laboratorio' | 'imagenologia' | 'remision' | 'terapia' | 'vacuna';
  descripcion: string;
  indicaciones?: string;
}
