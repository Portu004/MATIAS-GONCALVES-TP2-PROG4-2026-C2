import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ComentariosService {
  private apiUrl = `${environment.apiUrl}/comentarios`;

  constructor(private http: HttpClient) {}

  obtenerComentarios(publicacionId: string, limit = 5, offset = 0): Observable<any> {
    const params = new HttpParams()
      .set('limit', limit.toString())
      .set('offset', offset.toString());

    return this.http.get<any>(`${this.apiUrl}/${publicacionId}`, { params });
  }

  crearComentario(publicacionId: string, mensaje: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${publicacionId}`, { mensaje });
  }

  modificarComentario(comentarioId: string, mensaje: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${comentarioId}`, { mensaje });
  }
}