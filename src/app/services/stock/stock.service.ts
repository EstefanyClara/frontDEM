import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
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

  buscarInsumos(termino: string): Observable<Insumo[]> {
    const params = { termino };
    return this.http.get<Insumo[]>(`${this.apiUrl}/buscar`, { params });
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
  registrarSalida(id: number, cantidad: number, servicio?: string, usuarioId?: number, servicioId?: number): Observable<Insumo> {
    return this.http.post<Insumo>(`${this.apiUrl}/${id}/salida`, {
      cantidad,
      servicio: servicio,
      servicio_id: servicioId,
      usuarios_id: usuarioId
    });
  }

  getAlertasBajoStock(): Observable<AlertaStock[]> {
    return this.http.get<any[]>(`${this.apiUrl}/alertas-bajo-stock`).pipe(
      map(items => items.map(item => ({
        id: item.id,
        // Map flat backend object to nested Insumo object expected by frontend
        insumo: {
          id: item.id,
          nombre: item.nombre,
          marca: item.marca,
          descripcion: item.descripcion,
          stock_actual: item.stock_actual,
          stock_minimo: item.stock_minimo,
          imagen: item.imagen,
          proveedor: '' // Default/Empty as it might not be in the simple select
        },
        stockActual: item.stock_actual,
        stockMinimo: item.stock_minimo,
        proveedor: ''
      })))
    );
  }

  getProveedores(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/proveedores`);
  }

  getServicios(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/servicios`);
  }

  getProveedorHistorial(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/proveedores/${id}/historial`);
  }

  getHistorialGlobal(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/historial`);
  }

  getHistorialCompraInsumo(id: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/insumos/${id}/compras`);
  }

  ajustarStock(datos: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/ajuste`, datos);
  }

  searchInsumos(termino: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/buscar?termino=${termino}`);
  }
}
