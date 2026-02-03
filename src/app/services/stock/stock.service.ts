import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../envairoment';
import { Insumo } from '../../models/Insumo';
import { AlertaStock } from '../../models/AlertaStock';

@Injectable({
  providedIn: 'root'
})
export class StockService {
  private apiUrl = environment.apiUrl + '/stock';

  constructor(private http: HttpClient) { }

  getInsumos(): Observable<any> {
    const url = `${this.apiUrl}/todos`;
    return this.http.get<any>(url);
  }

  getInsumoPorId(id: number): Observable<Insumo> {
    const url = `${this.apiUrl}/${id}`;
    return this.http.get<any>(url);
  }

  createInsumo(insumo: Insumo): Observable<Insumo> {
    return this.http.post<Insumo>(this.apiUrl, insumo);
  }

  updateInsumo(id: number, insumo: Insumo): Observable<Insumo> {
    return this.http.put<Insumo>(`${this.apiUrl}/${id}`, insumo);
  }
  registrarEntrada(id: number, cantidad: number): Observable<Insumo> {
    return this.http.post<Insumo>(`${this.apiUrl}/${id}/entrada`, { cantidad });
  }
  registrarSalida(id: number, cantidad: number): Observable<Insumo> {
    return this.http.post<Insumo>(`${this.apiUrl}/${id}/salida`, { cantidad });
  }

  getAlertasBajoStock(): Observable<AlertaStock[]> {
    return this.http.get<AlertaStock[]>(`${this.apiUrl}/alertas-bajo-stock`);
  }
}
