import { Injectable } from '@angular/core';
import { AuthService } from './auth.service';

export type Rol = 'admin' | 'medico' | 'enfermera' | 'recepcion' | 'facturador' | 'auditor';

export interface ModuloPermisos {
  ver: Rol[];
  crear: Rol[];
  editar: Rol[];
  eliminar: Rol[];
  acciones?: Record<string, Rol[]>;
}

@Injectable({ providedIn: 'root' })
export class PermissionsService {

  private permisos: Record<string, ModuloPermisos> = {
    dashboard: {
      ver: ['admin', 'medico', 'enfermera', 'recepcion', 'facturador', 'auditor'],
      crear: [], editar: [], eliminar: []
    },
    patients: {
      ver: ['admin', 'medico', 'enfermera', 'recepcion', 'facturador', 'auditor'],
      crear: ['admin', 'recepcion'],
      editar: ['admin', 'recepcion'],
      eliminar: ['admin'],
      acciones: {
        ver_detalle: ['admin', 'medico', 'enfermera', 'recepcion', 'facturador', 'auditor'],
        crear_hc_desde_paciente: ['admin', 'medico'],
      }
    },
    appointments: {
      ver: ['admin', 'medico', 'enfermera', 'recepcion', 'facturador', 'auditor'],
      crear: ['admin', 'recepcion'],
      editar: ['admin', 'recepcion'],
      eliminar: ['admin'],
      acciones: {
        cambiar_estado: ['admin', 'recepcion'],
        ver_propias: ['medico'],
      }
    },
    clinical: {
      ver: ['admin', 'medico', 'enfermera', 'recepcion', 'auditor'],
      crear: ['admin', 'medico'],
      editar: ['admin', 'medico'],
      eliminar: ['admin'],
      acciones: {
        firmar: ['admin', 'medico'],
        signos_vitales: ['admin', 'medico', 'enfermera'],
        ver_historial: ['admin', 'medico', 'enfermera', 'recepcion', 'auditor'],
        editar_soap: ['admin', 'medico'],
        ordenes_medicas: ['admin', 'medico'],
      }
    },
    billing: {
      ver: ['admin', 'medico', 'recepcion', 'facturador', 'auditor'],
      crear: ['admin', 'facturador'],
      editar: ['admin', 'facturador'],
      eliminar: ['admin'],
      acciones: {
        anular: ['admin'],
        registrar_pago: ['admin', 'facturador'],
        ver_xml: ['admin', 'facturador', 'auditor'],
        ver_dian: ['admin', 'facturador', 'auditor'],
        gestionar_glosas: ['admin', 'facturador'],
      }
    },
    rips: {
      ver: ['admin', 'medico', 'recepcion', 'facturador', 'auditor'],
      crear: ['admin'],
      editar: ['admin'],
      eliminar: ['admin'],
      acciones: {
        validar: ['admin'],
        enviar: ['admin'],
        auditar: ['admin', 'auditor'],
      }
    },
    reports: {
      ver: ['admin', 'medico', 'enfermera', 'recepcion', 'facturador', 'auditor'],
      crear: [], editar: [], eliminar: [],
      acciones: {
        reporte_financiero: ['admin', 'facturador'],
        reporte_produccion: ['admin', 'medico'],
        reporte_completo: ['admin', 'auditor'],
      }
    },
    settings: {
      ver: ['admin'],
      crear: ['admin'],
      editar: ['admin'],
      eliminar: ['admin']
    }
  };

  constructor(private auth: AuthService) {}

  private getRol(): Rol | null {
    return this.auth.currentUser?.rol as Rol || null;
  }

  puedeVer(modulo: string): boolean {
    const rol = this.getRol();
    if (!rol) return false;
    const perm = this.permisos[modulo];
    return perm ? perm.ver.includes(rol) : false;
  }

  puedeCrear(modulo: string): boolean {
    const rol = this.getRol();
    if (!rol) return false;
    const perm = this.permisos[modulo];
    return perm ? perm.crear.includes(rol) : false;
  }

  puedeEditar(modulo: string): boolean {
    const rol = this.getRol();
    if (!rol) return false;
    const perm = this.permisos[modulo];
    return perm ? perm.editar.includes(rol) : false;
  }

  puedeEliminar(modulo: string): boolean {
    const rol = this.getRol();
    if (!rol) return false;
    const perm = this.permisos[modulo];
    return perm ? perm.eliminar.includes(rol) : false;
  }

  puedeAccion(modulo: string, accion: string): boolean {
    const rol = this.getRol();
    if (!rol) return false;
    const perm = this.permisos[modulo];
    if (!perm || !perm.acciones) return false;
    return perm.acciones[accion] ? perm.acciones[accion].includes(rol) : false;
  }

  getModulosVisibles(): string[] {
    const rol = this.getRol();
    if (!rol) return [];
    return Object.keys(this.permisos).filter(m => this.permisos[m].ver.includes(rol));
  }

  esSoloLectura(modulo: string): boolean {
    return this.puedeVer(modulo) && !this.puedeCrear(modulo) && !this.puedeEditar(modulo);
  }
}
