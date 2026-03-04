import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../envairoment';


export interface Proveedor {
    id?: number;
    nombre: string;
    contacto: string;
}

export interface Insumo {
    id: number;
    nombre: string;
    marca: string;
    categoria: string;
    stock_actual: number;
    stock_minimo: number;
    descripcion: string;
    equipo: string;
    ultimo_proveedor: string;
    fecha_actualizacion: string;
    imagen?: string;
    codigo_arce?: string;
}

@Injectable({
    providedIn: 'root'
})
export class RecepcionInsumosService {
    private apiUrl = environment.apiUrl + '/recepcion';

    constructor(private http: HttpClient) { }

    /**
     * Autocompletado de proveedores
     */
    buscarProveedores(termino: string): Observable<Proveedor[]> {
        const params = new HttpParams().set('nombre', termino);
        return this.http.get<Proveedor[]>(`${this.apiUrl}/buscar-proveedores`, { params });
    }

    /**
     * Búsqueda de insumo existente
     */
    buscarInsumoPorNombre(nombre: string): Observable<Insumo | null> {
        const params = new HttpParams().set('nombre', nombre);
        return this.http.get<Insumo | null>(`${this.apiUrl}/buscar-insumo`, { params });
    }

    /**
     * IMPORTANTE: Cambiado a POST porque esta acción "Crea" datos si no existen.
     * Enviar datos sensibles o de creación por la URL (params) no es seguro.
     */
    registrarCompraCompleta(formData: FormData): Observable<any> {
        // Usamos FormData porque tu formulario incluye una imagen (archivo)
        return this.http.post<any>(`${this.apiUrl}/registrar-compra-completa`, formData);
    }
    buscarInsumoPorCodigo(codigo: string): Observable<Insumo | null> {
        const params = new HttpParams().set('codigo', codigo);
        return this.http.get<Insumo | null>(`${this.apiUrl}/buscar-insumo-codigo`, { params });
    }
}
