import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../envairoment';

export interface Proveedor {
    id?: number;
    nombre: string;
    contacto: string;
}

export interface InsumoBD {
    id: number;
    nombre: string;
    marca?: string;
    descripcion?: string;
}

@Injectable({
    providedIn: 'root'
})
export class RecepcionInsumosService {
    private apiUrl = environment.apiUrl + '/recepcion'; // Assumed endpoint

    constructor(private http: HttpClient) { }

    obtenerOCrearProveedor(nombre: string, contacto: string): Observable<Proveedor> {
        // Mock implementation for now to satisfy build
        return of({ id: 1, nombre, contacto });
    }

    buscarInsumoPorNombre(nombre: string): Observable<InsumoBD | null> {
        // Mock implementation
        return of(null);
    }

    crearInsumo(data: any): Observable<InsumoBD> {
        // Mock implementation
        return of({ id: Math.floor(Math.random() * 1000), ...data });
    }

    registrarCompra(data: any): Observable<any> {
        // Mock implementation
        return of({ success: true, message: 'Compra registrada (MOCK)' });
    }
}
