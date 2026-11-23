import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class EstadisticasService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/estadisticas`;

  private buildParams(desde?: string, hasta?: string): HttpParams {
    let params = new HttpParams();
    if (desde) params = params.set('desde', desde);
    if (hasta) params = params.set('hasta', hasta);
    return params;
  }

  publicacionesPorUsuario(desde?: string, hasta?: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/publicaciones-por-usuario`, {
      params: this.buildParams(desde, hasta),
    });
  }

  comentariosPorTiempo(desde?: string, hasta?: string): Observable<{
    total: number;
    porFecha: { fecha: string; cantidad: number }[];
  }> {
    return this.http.get<{
      total: number;
      porFecha: { fecha: string; cantidad: number }[];
    }>(`${this.apiUrl}/comentarios-por-tiempo`, {
      params: this.buildParams(desde, hasta),
    });
  }

  comentariosPorPublicacion(desde?: string, hasta?: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/comentarios-por-publicacion`, {
      params: this.buildParams(desde, hasta),
    });
  }
}