// frontend/src/app/core/services/auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';

export interface DemoCompany {
  clave: string;
  nombre: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = '/api/auth';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  /**
   * Realiza la petición HTTP POST real al backend de Fastify
   */
  login(credentials: { email: string; password: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, credentials);
  }

  /**
   * Empresas ficticias de la demostración. Fuera de ella, esta ruta no existe.
   */
  getDemoCompanies(): Observable<{ empresas: DemoCompany[] }> {
    return this.http.get<{ empresas: DemoCompany[] }>('/api/demo');
  }

  loginDemo(empresa: string): Observable<any> {
    return this.http.post('/api/demo/login', { empresa });
  }

  /**
   * Nombre de la empresa dueña de la sesión, según el token
   */
  getMyCompany(): Observable<{ tenant: { nombre: string } }> {
    return this.http.get<{ tenant: { nombre: string } }>('/api/tenant/mi-empresa');
  }

  /**
   * Guarda de forma segura el token JWT en el navegador
   */
  saveSession(token: string, user: any): void {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  }

  /**
   * Soluciona Error en auth.interceptor.ts:
   * Recupera el token guardado para las cabeceras de Fastify
   */
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  /**
   * Soluciona Error en dashboard.component.ts:
   * Limpia el almacenamiento de la sesión corporativa y redirige al login
   */
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }
}