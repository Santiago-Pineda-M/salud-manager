import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LayoutComponent } from './layout/layout.component';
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
import { PaginationComponent } from './shared/pagination/pagination.component';

@NgModule({
  declarations: [
    AppComponent,
    LayoutComponent,
    LoginComponent,
    DashboardComponent,
    PatientsComponent,
    PatientFormComponent,
    PatientDetailComponent,
    AppointmentsComponent,
    ClinicalComponent,
    ClinicalFormComponent,
    ClinicalDetailComponent,
    BillingComponent,
    InvoiceDetailComponent,
    RipsComponent,
    ReportsComponent,
    SettingsComponent,
    PaginationComponent
  ],
  imports: [
    BrowserModule,
    CommonModule,
    AppRoutingModule,
    FormsModule,
    ReactiveFormsModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
