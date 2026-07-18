export interface Appointment {
  id: string;
  tenantId: string;
  pacienteId: string;
  pacienteNombre: string;
  medicoId: string;
  medicoNombre: string;
  especialidad: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  tipoCita: 'consulta' | 'control' | 'urgencia' | 'telemedicina' | 'procedimiento';
  estado: 'programada' | 'confirmada' | 'en_atencion' | 'atendida' | 'no_asistio' | 'cancelada';
  motivo?: string;
  observaciones?: string;
  valorCita: number;
  recordatorioWhatsApp: boolean;
  recordatorioEmail: boolean;
  createdAt: string;
}
