import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { StorageService } from './storage.service';
import { Appointment } from '../models/appointment.model';
import { MOCK_APPOINTMENTS } from './mock-data';

@Injectable({ providedIn: 'root' })
export class AppointmentService {
  private appointmentsSubject = new BehaviorSubject<Appointment[]>([]);
  public appointments$: Observable<Appointment[]> = this.appointmentsSubject.asObservable();

  constructor(private storage: StorageService) {
    this.load();
  }

  private load(): void {
    let data = this.storage.get<Appointment[]>('appointments');
    if (!data || data.length === 0) {
      if (!this.storage.isCleared()) {
        data = MOCK_APPOINTMENTS;
        this.storage.set('appointments', data);
      } else {
        data = [];
      }
    }
    this.appointmentsSubject.next(data);
  }

  getAll(): Appointment[] {
    return this.appointmentsSubject.value;
  }

  getById(id: string): Appointment | undefined {
    return this.appointmentsSubject.value.find(a => a.id === id);
  }

  getByDate(date: string): Appointment[] {
    return this.appointmentsSubject.value.filter(a => a.fecha === date);
  }

  getByMedico(medicoId: string, date?: string): Appointment[] {
    return this.appointmentsSubject.value.filter(a =>
      a.medicoId === medicoId && (!date || a.fecha === date)
    );
  }

  getByPaciente(pacienteId: string): Appointment[] {
    return this.appointmentsSubject.value.filter(a => a.pacienteId === pacienteId);
  }

  getHoy(): Appointment[] {
    const hoy = new Date().toISOString().split('T')[0];
    return this.getByDate(hoy);
  }

  create(data: Omit<Appointment, 'id' | 'createdAt'>): Appointment {
    const appt: Appointment = {
      ...data,
      id: this.storage.generateId(),
      createdAt: new Date().toISOString()
    };
    const all = [...this.appointmentsSubject.value, appt];
    this.storage.set('appointments', all);
    this.appointmentsSubject.next(all);
    return appt;
  }

  update(id: string, data: Partial<Appointment>): Appointment | null {
    const all = this.appointmentsSubject.value;
    const idx = all.findIndex(a => a.id === id);
    if (idx === -1) return null;
    all[idx] = { ...all[idx], ...data };
    this.storage.set('appointments', all);
    this.appointmentsSubject.next([...all]);
    return all[idx];
  }

  updateEstado(id: string, estado: Appointment['estado']): Appointment | null {
    return this.update(id, { estado });
  }

  delete(id: string): boolean {
    const all = this.appointmentsSubject.value.filter(a => a.id !== id);
    this.storage.set('appointments', all);
    this.appointmentsSubject.next(all);
    return true;
  }

  getCount(): number {
    return this.appointmentsSubject.value.length;
  }

  getEstadisticas() {
    const all = this.appointmentsSubject.value;
    const hoy = new Date().toISOString().split('T')[0];
    return {
      total: all.length,
      hoy: all.filter(a => a.fecha === hoy).length,
      programadas: all.filter(a => a.estado === 'programada').length,
      atendidas: all.filter(a => a.estado === 'atendida').length,
      noAsistieron: all.filter(a => a.estado === 'no_asistio').length,
      canceladas: all.filter(a => a.estado === 'cancelada').length
    };
  }
}
