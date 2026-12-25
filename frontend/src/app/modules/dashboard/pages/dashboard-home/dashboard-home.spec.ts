import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DashboardHomeComponent } from './dashboard-home';

describe('DashboardHomeComponent', () => {
  it('muestra la empresa activa y sus clientes', () => {
    TestBed.configureTestingModule({
      imports: [DashboardHomeComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(DashboardHomeComponent);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    http.expectOne('/api/customers').flush({ customers: [{ id: '1', nitRut: '123', razonSocial: 'Hotel Demo' }] });
    http.expectOne('/api/tenant/mi-empresa').flush({ tenant: { nombre: 'Andina Muebles' } });
    fixture.changeDetectorRef.detectChanges();

    const texto = (fixture.nativeElement as HTMLElement).textContent;
    expect(texto).toContain('Andina Muebles');
    expect(texto).toContain('Hotel Demo');
  });
});
