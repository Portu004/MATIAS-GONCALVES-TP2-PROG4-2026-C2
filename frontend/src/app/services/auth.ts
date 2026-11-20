import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  private readonly TOKEN_KEY = 'orbit_token';
  private readonly USER_KEY = 'orbit_usuario';

  private readonly AVISO_ANTES_DE_VENCER_MS = 5 * 60 * 1000; // Avisa 5 min antes (a los 10 min)
  private timerAviso: ReturnType<typeof setTimeout> | null = null;
  private timerExpiracion: ReturnType<typeof setTimeout> | null = null;

  readonly usuarioActual = signal<any | null>(this.leerUsuarioGuardado());
  readonly mostrarAvisoSesion = signal<boolean>(false);

  constructor() {
    if (this.estaAutenticado()) {
      this.iniciarTemporizadorSesion();
    }
  }

  registro(usuario: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/registro`, usuario).pipe(
      tap((res: any) => this.guardarSesionDesdeRespuesta(res)),
    );
  }

  login(credenciales: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, credenciales).pipe(
      tap((res: any) => this.guardarSesionDesdeRespuesta(res)),
    );
  }

  autorizar(): Observable<any> {
    return this.http.post(`${this.apiUrl}/autorizar`, {}).pipe(
      tap((res: any) => {
        if (res?.usuario) {
          localStorage.setItem(this.USER_KEY, JSON.stringify(res.usuario));
          this.usuarioActual.set(res.usuario);
        }
        this.iniciarTemporizadorSesion();
      }),
    );
  }

  refrescar(): Observable<any> {
    return this.http.post(`${this.apiUrl}/refrescar`, {}).pipe(
      tap((res: any) => {
        this.mostrarAvisoSesion.set(false);
        this.guardarSesionDesdeRespuesta(res);
      }),
    );
  }

  obtenerToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  estaAutenticado(): boolean {
    return !!this.obtenerToken();
  }

  ocultarAvisoSesion(): void {
    this.mostrarAvisoSesion.set(false);
  }

  limpiarSesion(): void {
    this.limpiarTimers();
    this.mostrarAvisoSesion.set(false);
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.usuarioActual.set(null);
  }

  cerrarSesion(): void {
    this.limpiarSesion();
    this.router.navigate(['/login']);
  }

  iniciarTemporizadorSesion(): void {
    this.limpiarTimers();
    const token = this.obtenerToken();
    if (!token) return;

    const expMs = this.obtenerExpiracionTokenMs(token);
    if (!expMs) return;

    const restanteMs = expMs - Date.now();
    if (restanteMs <= 0) {
      this.cerrarSesion();
      return;
    }

    const tiempoParaAvisoMs = Math.max(0, restanteMs - this.AVISO_ANTES_DE_VENCER_MS);

    this.timerAviso = setTimeout(() => {
      this.mostrarAvisoSesion.set(true);
    }, tiempoParaAvisoMs);

    this.timerExpiracion = setTimeout(() => {
      this.cerrarSesion();
    }, restanteMs);
  }

  private limpiarTimers(): void {
    if (this.timerAviso) {
      clearTimeout(this.timerAviso);
      this.timerAviso = null;
    }
    if (this.timerExpiracion) {
      clearTimeout(this.timerExpiracion);
      this.timerExpiracion = null;
    }
  }

  private obtenerExpiracionTokenMs(token: string): number | null {
    try {
      const payloadBase64 = token.split('.')[1];
      const payload = JSON.parse(atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/')));
      return payload?.exp ? payload.exp * 1000 : null;
    } catch {
      return null;
    }
  }

  private guardarSesionDesdeRespuesta(res: any): void {
    const token = res?.token ?? res?.access_token;
    if (token) {
      localStorage.setItem(this.TOKEN_KEY, token);
      this.iniciarTemporizadorSesion();
    }
    if (res?.usuario) {
      localStorage.setItem(this.USER_KEY, JSON.stringify(res.usuario));
      this.usuarioActual.set(res.usuario);
    }
  }

  private leerUsuarioGuardado(): any | null {
    const raw = localStorage.getItem(this.USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
}