export interface Patient {
  id: string;
  tenantId: string;
  tipoDocumento: 'CC' | 'TI' | 'RC' | 'CE' | 'PA' | 'MS';
  numeroDocumento: string;
  nombre: string;
  apellido: string;
  fechaNacimiento: string;
  sexo: 'M' | 'F' | 'O';
  estadoCivil?: string;
  telefono: string;
  email?: string;
  direccion: string;
  ciudad: string;
  departamento: string;
  tipoVinculacion: 'contribuido' | 'subsidado' | 'particular' | 'arl' | 'sis' | 'militar';
  eps: string;
  plan?: string;
  vigencia?: string;
  tipoSangre?: string;
  alergias?: string[];
  contactoEmergencia: string;
  telefonoEmergencia: string;
  foto?: string;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}
