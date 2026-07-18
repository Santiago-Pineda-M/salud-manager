export interface User {
  id: string;
  email: string;
  password: string;
  nombre: string;
  apellido: string;
  rol: 'admin' | 'medico' | 'enfermera' | 'recepcion' | 'facturador' | 'auditor';
  especialidad?: string;
  activo: boolean;
  tenantId: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  token?: string;
  error?: string;
}
