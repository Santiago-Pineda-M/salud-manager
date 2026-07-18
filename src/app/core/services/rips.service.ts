import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { StorageService } from './storage.service';
import { RIPS } from '../models/rips.model';
import { MOCK_RIPS } from './mock-data';

@Injectable({ providedIn: 'root' })
export class RipsService {
  private ripsSubject = new BehaviorSubject<RIPS[]>([]);
  public rips$: Observable<RIPS[]> = this.ripsSubject.asObservable();

  constructor(private storage: StorageService) {
    this.load();
  }

  private load(): void {
    let data = this.storage.get<RIPS[]>('rips');
    if (!data || data.length === 0) {
      if (!this.storage.isCleared()) {
        data = MOCK_RIPS;
        this.storage.set('rips', data);
      } else {
        data = [];
      }
    }
    this.ripsSubject.next(data);
  }

  getAll(): RIPS[] {
    return this.ripsSubject.value;
  }

  getById(id: string): RIPS | undefined {
    return this.ripsSubject.value.find(r => r.id === id);
  }

  getByPaciente(pacienteId: string): RIPS[] {
    return this.ripsSubject.value.filter(r => r.pacienteId === pacienteId);
  }

  generateFromAtencion(data: {
    pacienteId: string;
    pacienteNombre: string;
    pacienteDocumento: string;
    tipoDocumento: string;
    atencionId: string;
    fechaAtencion: string;
    tipoServicio: RIPS['tipoServicio'];
    codigoServicio: string;
    codigoDiagnostico: string;
    diagnosticoNombre: string;
    valorServicio: number;
    copago?: number;
    cuotaModeradora?: number;
  }): RIPS {
    const rips: RIPS = {
      id: this.storage.generateId(),
      tenantId: 'tenant_001',
      ...data,
      copago: data.copago || 0,
      cuotaModeradora: data.cuotaModeradora || 0,
      valorMensual: data.valorServicio,
      estado: 'generado',
      jsonRIPS: {
        tipoDocPaciente: data.tipoDocumento,
        numDocPaciente: data.pacienteDocumento,
        codPrestador: '900123456',
        fechaAtencion: data.fechaAtencion,
        codServicio: data.codigoServicio,
        codDiagnostico: data.codigoDiagnostico,
        valorServicio: data.valorServicio,
        tipoServicio: data.tipoServicio
      },
      createdAt: new Date().toISOString()
    };

    const all = [...this.ripsSubject.value, rips];
    this.storage.set('rips', all);
    this.ripsSubject.next(all);
    return rips;
  }

  updateEstado(id: string, estado: RIPS['estado']): RIPS | null {
    const all = this.ripsSubject.value;
    const idx = all.findIndex(r => r.id === id);
    if (idx === -1) return null;
    all[idx] = { ...all[idx], estado, fechaEnvio: estado === 'enviado' ? new Date().toISOString() : all[idx].fechaEnvio };
    this.storage.set('rips', all);
    this.ripsSubject.next([...all]);
    return all[idx];
  }

  getEstadisticas() {
    const all = this.ripsSubject.value;
    return {
      total: all.length,
      generados: all.filter(r => r.estado === 'generado').length,
      validados: all.filter(r => r.estado === 'validado').length,
      enviados: all.filter(r => r.estado === 'enviado').length,
      aceptados: all.filter(r => r.estado === 'aceptado').length,
      rechazados: all.filter(r => r.estado === 'rechazado').length,
      valorTotal: all.reduce((s, r) => s + r.valorServicio, 0)
    };
  }
}
