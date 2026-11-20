import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
providedIn: 'root'
})
export class PublicacionesService {

private apiUrl = `${environment.apiUrl}/publicaciones`; 

constructor(private http: HttpClient) {}


obtenerPublicaciones(limit: number, offset: number, orden: string, usuarioId?: string): Observable<any> {
    let params = new HttpParams()
    .set('limit', limit.toString())
    .set('offset', offset.toString())
    .set('orden', orden);
    
    if (usuarioId) {
    params = params.set('usuarioId', usuarioId);
    }
    
    return this.http.get<any>(this.apiUrl, { params });
}


crearPublicacion(datos: FormData): Observable<any> {
    return this.http.post<any>(this.apiUrl, datos);
}


eliminarPublicacion(idPublicacion: string, usuarioId: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${idPublicacion}?usuarioId=${usuarioId}`);
}

  // POST: dar "Me gusta"
darLike(idPublicacion: string, usuarioId: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${idPublicacion}/like`, { usuarioId });
}

  // DELETE: sacar "Me gusta"
quitarLike(idPublicacion: string, usuarioId: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${idPublicacion}/like?usuarioId=${usuarioId}`);
  }

obtenerPublicacionPorId(idPublicacion: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${idPublicacion}`);
  }


}