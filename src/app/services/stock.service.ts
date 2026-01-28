import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';

export interface Insumo {
  id: string;
  codigo: string;
  marca: string;
  detalles: string;
  stockActual: number;
}

export interface Producto {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string;
  marca: string;
  proveedor: string;
  equipo?: string;
  stockActual: number;
  imagenUrl: string;
}

export interface AlertaStock {
  insumoId: string;
  codigo: string;
  marca: string;
  stockRestante: number;
  fecha: Date;
}

@Injectable({
  providedIn: 'root'
})
export class StockService {
  // En el futuro estos datos vendrán desde la API / base de datos
  private alertasSubject = new BehaviorSubject<AlertaStock[]>([]);
  alertas$ = this.alertasSubject.asObservable();

  constructor() {}

  buscarInsumoPorCodigoOMarca(termino: string): Observable<Insumo | null> {
    // TODO: Reemplazar por llamada HTTP real.
    // De momento devolvemos un insumo de ejemplo para pruebas.
    const mock: Insumo = {
      id: 'demo-1',
      codigo: 'COD-123',
      marca: 'Cable demo',
      detalles: 'Cable genérico para pruebas',
      stockActual: 50
    };

    if (!termino) {
      return of(null);
    }

    return of(mock);
  }

  registrarSalida(insumo: Insumo, cantidad: number, servicio: string): Observable<{ stockRestante: number }> {
    // TODO: Reemplazar por llamada HTTP que:
    // 1. Descuente la cantidad del stock en la BD.
    // 2. Devuelva el stock resultante.
    const stockRestante = insumo.stockActual - cantidad;

    // Si el stock baja de 30, generamos alerta local
    if (stockRestante < 30) {
      const alerta: AlertaStock = {
        insumoId: insumo.id,
        codigo: insumo.codigo,
        marca: insumo.marca,
        stockRestante,
        fecha: new Date()
      };
      const actuales = this.alertasSubject.value;
      this.alertasSubject.next([...actuales, alerta]);
    }

    return of({ stockRestante });
  }

  obtenerProductos(): Observable<Producto[]> {
    // TODO: Reemplazar por llamada HTTP real a la API de productos.
    const productosDemo: Producto[] = [
      {
        id: 'p1',
        codigo: 'CAB-001',
        nombre: 'Cable HDMI 2m',
        descripcion: 'Cable HDMI de alta velocidad de 2 metros.',
        marca: 'Marca X',
        proveedor: 'Proveedor A',
        equipo: 'Monitores',
        stockActual: 42,
        imagenUrl: 'https://via.placeholder.com/400x250?text=Cable+HDMI'
      },
      {
        id: 'p2',
        codigo: 'CAB-002',
        nombre: 'Cable de red CAT6 5m',
        descripcion: 'Cable UTP CAT6 de 5 metros, color azul.',
        marca: 'Marca Y',
        proveedor: 'Proveedor B',
        equipo: 'Red',
        stockActual: 15,
        imagenUrl: 'https://via.placeholder.com/400x250?text=Cable+de+red'
      },
      {
        id: 'p3',
        codigo: 'CAB-003',
        nombre: 'Cable de alimentación',
        descripcion: 'Cable de alimentación estándar para PC.',
        marca: 'Marca Z',
        proveedor: 'Proveedor C',
        equipo: 'PC',
        stockActual: 60,
        imagenUrl: 'https://via.placeholder.com/400x250?text=Cable+alimentacion'
      }
    ];

    return of(productosDemo);
  }

  limpiarAlertas(): void {
    this.alertasSubject.next([]);
  }
}

