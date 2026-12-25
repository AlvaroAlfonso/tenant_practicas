//frontend/src/app/modules/auth/services/auth.service.ts

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = '/api/auth';

  // Flujo 1: Login existente acoplado al backend
  login(credentials: { email: string; password_hash: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => {
        if (response && response.token) {
          localStorage.setItem('token', response.token);
          localStorage.setItem('user', JSON.stringify(response.user));
        }
      })
    );
  }

  // Flujo 2: Registro del Tenant y su Administrador Inicial (Tu nuevo requerimiento)
  registerTenant(data: { 
    nombreComercial: string; 
    rfcNit: string; 
    emailPrincipal: string; 
    username: string; 
    nombreAdmin: string; 
    password: string; 
  }): Observable<any> {
  return this.http.post(`${this.apiUrl}/register-tenant`, data);
}

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
}