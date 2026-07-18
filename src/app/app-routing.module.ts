import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout.component';
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';
import { LoginComponent } from './modules/auth/login.component';
import { DashboardComponent } from './modules/dashboard/dashboard.component';
import { PatientsComponent } from './modules/patients/patients.component';
import { PatientFormComponent } from './modules/patients/patient-form.component';
import { PatientDetailComponent } from './modules/patients/patient-detail.component';
import { AppointmentsComponent } from './modules/appointments/appointments.component';
import { ClinicalComponent } from './modules/clinical/clinical.component';
import { ClinicalFormComponent } from './modules/clinical/clinical-form.component';
import { ClinicalDetailComponent } from './modules/clinical/clinical-detail.component';
import { BillingComponent } from './modules/billing/billing.component';
import { InvoiceDetailComponent } from './modules/billing/invoice-detail.component';
import { RipsComponent } from './modules/rips/rips.component';
import { ReportsComponent } from './modules/reports/reports.component';
import { SettingsComponent } from './modules/settings/settings.component';

const routes: Routes = [
  { path: 'auth/login', component: LoginComponent },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent, canActivate: [RoleGuard], data: { module: 'dashboard' } },

      { path: 'patients', component: PatientsComponent, canActivate: [RoleGuard], data: { module: 'patients' } },
      { path: 'patients/new', component: PatientFormComponent, canActivate: [RoleGuard], data: { module: 'patients', action: 'crear' } },
      { path: 'patients/:id', component: PatientDetailComponent, canActivate: [RoleGuard], data: { module: 'patients' } },
      { path: 'patients/:id/edit', component: PatientFormComponent, canActivate: [RoleGuard], data: { module: 'patients', action: 'editar' } },

      { path: 'appointments', component: AppointmentsComponent, canActivate: [RoleGuard], data: { module: 'appointments' } },

      { path: 'clinical', component: ClinicalComponent, canActivate: [RoleGuard], data: { module: 'clinical' } },
      { path: 'clinical/new', component: ClinicalFormComponent, canActivate: [RoleGuard], data: { module: 'clinical', action: 'crear' } },
      { path: 'clinical/:id', component: ClinicalDetailComponent, canActivate: [RoleGuard], data: { module: 'clinical' } },
      { path: 'clinical/new/:patientId', component: ClinicalFormComponent, canActivate: [RoleGuard], data: { module: 'clinical', action: 'crear' } },

      { path: 'billing', component: BillingComponent, canActivate: [RoleGuard], data: { module: 'billing' } },
      { path: 'billing/:id', component: InvoiceDetailComponent, canActivate: [RoleGuard], data: { module: 'billing' } },

      { path: 'rips', component: RipsComponent, canActivate: [RoleGuard], data: { module: 'rips' } },

      { path: 'reports', component: ReportsComponent, canActivate: [RoleGuard], data: { module: 'reports' } },

      { path: 'settings', component: SettingsComponent, canActivate: [RoleGuard], data: { module: 'settings' } },

      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
