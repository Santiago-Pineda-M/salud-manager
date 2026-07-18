import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { StorageService } from './storage.service';
import { ClinicalHistory } from '../models/clinical.model';
import { MOCK_CLINICAL_HISTORIES } from './mock-data';

@Injectable({ providedIn: 'root' })
export class ClinicalService {
  private historiesSubject = new BehaviorSubject<ClinicalHistory[]>([]);
  public histories$: Observable<ClinicalHistory[]> = this.historiesSubject.asObservable();

  constructor(private storage: StorageService) {
    this.load();
  }

  private load(): void {
    let data = this.storage.get<ClinicalHistory[]>('clinical_histories');
    if (!data || data.length === 0) {
      if (!this.storage.isCleared()) {
        data = MOCK_CLINICAL_HISTORIES;
        this.storage.set('clinical_histories', data);
      } else {
        data = [];
      }
    }
    this.historiesSubject.next(data);
  }

  getAll(): ClinicalHistory[] {
    return this.historiesSubject.value;
  }

  getById(id: string): ClinicalHistory | undefined {
    return this.historiesSubject.value.find(h => h.id === id);
  }

  getByPaciente(pacienteId: string): ClinicalHistory[] {
    return this.historiesSubject.value
      .filter(h => h.pacienteId === pacienteId)
      .sort((a, b) => new Date(b.fechaAtencion).getTime() - new Date(a.fechaAtencion).getTime());
  }

  getByMedico(medicoId: string): ClinicalHistory[] {
    return this.historiesSubject.value.filter(h => h.medicoId === medicoId);
  }

  create(data: Omit<ClinicalHistory, 'id' | 'createdAt' | 'updatedAt'>): ClinicalHistory {
    const hc: ClinicalHistory = {
      ...data,
      id: this.storage.generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const all = [...this.historiesSubject.value, hc];
    this.storage.set('clinical_histories', all);
    this.historiesSubject.next(all);
    return hc;
  }

  update(id: string, data: Partial<ClinicalHistory>): ClinicalHistory | null {
    const all = this.historiesSubject.value;
    const idx = all.findIndex(h => h.id === id);
    if (idx === -1) return null;
    all[idx] = { ...all[idx], ...data, updatedAt: new Date().toISOString() };
    this.storage.set('clinical_histories', all);
    this.historiesSubject.next([...all]);
    return all[idx];
  }

  firmar(id: string): ClinicalHistory | null {
    return this.update(id, { estado: 'firmada', firmaDigital: true });
  }

  delete(id: string): boolean {
    const all = this.historiesSubject.value.filter(h => h.id !== id);
    this.storage.set('clinical_histories', all);
    this.historiesSubject.next(all);
    return true;
  }

  getCount(): number {
    return this.historiesSubject.value.length;
  }
}
