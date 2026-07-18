import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { StorageService } from './storage.service';
import { Patient } from '../models/patient.model';
import { MOCK_PATIENTS } from './mock-data';

@Injectable({ providedIn: 'root' })
export class PatientService {
  private patientsSubject = new BehaviorSubject<Patient[]>([]);
  public patients$: Observable<Patient[]> = this.patientsSubject.asObservable();

  constructor(private storage: StorageService) {
    this.loadPatients();
  }

  private loadPatients(): void {
    let patients = this.storage.get<Patient[]>('patients');
    if (!patients || patients.length === 0) {
      if (!this.storage.isCleared()) {
        patients = MOCK_PATIENTS;
        this.storage.set('patients', patients);
      } else {
        patients = [];
      }
    }
    this.patientsSubject.next(patients);
  }

  getAll(): Patient[] {
    return this.patientsSubject.value;
  }

  getById(id: string): Patient | undefined {
    return this.patientsSubject.value.find(p => p.id === id);
  }

  search(term: string): Patient[] {
    const lower = term.toLowerCase();
    return this.patientsSubject.value.filter(p =>
      p.nombre.toLowerCase().includes(lower) ||
      p.apellido.toLowerCase().includes(lower) ||
      p.numeroDocumento.includes(term) ||
      p.telefono.includes(term)
    );
  }

  create(patient: Omit<Patient, 'id' | 'createdAt' | 'updatedAt'>): Patient {
    const newPatient: Patient = {
      ...patient,
      id: this.storage.generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const patients = [...this.patientsSubject.value, newPatient];
    this.storage.set('patients', patients);
    this.patientsSubject.next(patients);
    return newPatient;
  }

  update(id: string, data: Partial<Patient>): Patient | null {
    const patients = this.patientsSubject.value;
    const index = patients.findIndex(p => p.id === id);
    if (index === -1) return null;
    const updated = { ...patients[index], ...data, updatedAt: new Date().toISOString() };
    patients[index] = updated;
    this.storage.set('patients', patients);
    this.patientsSubject.next([...patients]);
    return updated;
  }

  delete(id: string): boolean {
    const patients = this.patientsSubject.value.filter(p => p.id !== id);
    this.storage.set('patients', patients);
    this.patientsSubject.next(patients);
    return true;
  }

  getCount(): number {
    return this.patientsSubject.value.length;
  }
}
