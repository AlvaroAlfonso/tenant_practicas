import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app';

describe('AppComponent', () => {
  it('crea la aplicación', () => {
    TestBed.configureTestingModule({ imports: [AppComponent], providers: [provideRouter([])] });
    expect(TestBed.createComponent(AppComponent).componentInstance).toBeTruthy();
  });
});
