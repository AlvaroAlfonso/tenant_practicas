//frontend/src/app/modules/dashboard/pages/dashboard-home/dashboard-home.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Dialog } from 'primeng/dialog';
import { HttpHeaders } from '@angular/common/http';

import { AuthService } from '../../../../core/services/auth.service';
import { CustomerService } from '../../services/customer.service.js';

export interface Customer {
  id: string;
  nitRut: string;
  razonSocial: string;
  tenantId?: string;
  createdAt?: string;
}

@Component({
  selector: 'app-dashboard-home',
  standalone: true,
  imports: [
    CommonModule, 
    ReactiveFormsModule,
    Dialog
  ],
  templateUrl: './dashboard-home.html',
  styleUrls: ['./dashboard-home.css']
})
export class DashboardHomeComponent implements OnInit {
  private customerService = inject(CustomerService);
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);

  public customers: Customer[] = [];
  public companyName: string = '';
  public isLoading: boolean = true;
  public errorMessage: string = '';
  public displayModal: boolean = false;
  public customerForm!: FormGroup;
  public isSaving: boolean = false;

  ngOnInit(): void {
    this.cargarClientes();
    this.inicializarFormulario();
    this.authService.getMyCompany().subscribe({
      next: ({ tenant }) => (this.companyName = tenant.nombre)
    });
  }

  cerrarSesion(): void {
    this.authService.logout();
  }

  inicializarFormulario(): void {
    this.customerForm = this.fb.group({
      nitRut: ['', [Validators.required, Validators.minLength(5)]],
      razonSocial: ['', [Validators.required, Validators.minLength(3)]]
    });
  }

  // Generamos opciones de cabecera seguras con el token JWT guardado en el Login
  private obtenerHeaders(): { headers: HttpHeaders } {
    const token = localStorage.getItem('token');
    return {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}`
      })
    };
  }

cargarClientes(): void {
    this.isLoading = true;
    const options = this.obtenerHeaders();

    // 💡 Enviamos las opciones con el token al servicio externo
    this.customerService.getCustomers(options).subscribe({
      next: (clientesMapeados: any[]) => {
        
        // Como el servicio ya usó .pipe(map()), 'clientesMapeados' es el arreglo directo de objetos
        this.customers = clientesMapeados || [];
        
        this.isLoading = false;
      },
      error: (err) => {
        console.error('❌ Error al recuperar los clientes del CRM:', err);
        this.errorMessage = 'No se pudieron cargar las empresas clientes de la organización (Verifica tu sesión).';
        this.isLoading = false;
      }
    });
  }

  abrirModal(): void {
    this.customerForm.reset();
    this.displayModal = true;
  }

  cerrarModal(): void {
    this.displayModal = false;
  }

  guardarCliente(): void {
    if (this.customerForm.invalid) {
      this.customerForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    const formValues = this.customerForm.value;
    const options = this.obtenerHeaders();

    const payload = {
      nitRut: formValues.nitRut,
      razonSocial: formValues.razonSocial
    };

    // 💡 Inyectamos el payload junto a las opciones de autenticación
    this.customerService.createCustomer(payload, options).subscribe({
      next: (res) => {
        this.cargarClientes();
        this.cerrarModal();
        this.isSaving = false;
      },
      error: (err) => {
        console.error('❌ [CRM]: Error al registrar el cliente:', err);
        alert(err.error?.message || 'Error interno al registrar la empresa cliente.');
        this.isSaving = false;
      }
    });
  }
}