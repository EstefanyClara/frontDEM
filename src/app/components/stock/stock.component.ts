import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { NavBarComponent } from '../nav-bar/nav-bar.component';
import { StockService } from '../../services/stock/stock.service';
import * as XLSX from 'xlsx';
import { Insumo } from '../../models/Insumo';
import { AlertaStock } from '../../models/AlertaStock';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-stock',
  standalone: true,
  imports: [CommonModule, RouterModule, NavBarComponent],
  templateUrl: './stock.component.html',
  styleUrls: ['./stock.component.css']
})
export class StockComponent {
  alertasBajoStock: AlertaStock[] = [];
  insumoSeleccionado: Insumo | null = null;
  mostrarModal: boolean = false;
  usuarioEsAdmin: boolean = false;

  constructor(
    private router: Router,
    private stockService: StockService,
    private authService: AuthService
  ) {
    this.stockService.getAlertasBajoStock().subscribe((alertas: AlertaStock[]) => {
      this.alertasBajoStock = alertas.sort((a, b) => a.stockActual - b.stockActual);
    });

    const user = this.authService.getLoggedUser();
    console.log('Usuario logueado:', user);
    // Allow all logged in users to access adjustment
    if (user) {
      this.usuarioEsAdmin = true;
    }
    console.log('Es Admin:', this.usuarioEsAdmin);
  }

  abrirModal(insumo: Insumo): void {
    this.insumoSeleccionado = insumo;
    this.mostrarModal = true;
  }

  cerrarModal(): void {
    this.mostrarModal = false;
    this.insumoSeleccionado = null;
  }

  onRecepcionInsumos(): void {
    this.router.navigate(['/stock/recepcion']);
  }

  onSalidaInsumos(): void {
    this.router.navigate(['/stock/salida']);
  }

  onPedidosInternos(): void {
    this.router.navigate(['/stock/pedidos-internos']);
  }

  onInsumos(): void {
    this.router.navigate(['/stock/insumos']);
  }

  onProveedores(): void {
    this.router.navigate(['/stock/proveedores']);
  }

  onAjusteStock(): void {
    this.router.navigate(['/stock/ajuste']);
  }

  onHistorial(): void {
    this.router.navigate(['/stock/historial']);
  }

  onImportarExcel(): void {
    this.stockService.getInsumos().subscribe((insumos: any[]) => {
      if (!insumos || !insumos.length) return;

      const datos = insumos.map((i: any) => ({
        'ID': i.id,
        'Nombre': i.nombre,
        'Marca': i.marca,
        'Stock Actual': i.stock_actual,
        'Proveedor': i.ultimo_proveedor || 'Sin registro'
      }));

      const hoja = XLSX.utils.json_to_sheet(datos);

      // Definimos el rango de la tabla (desde A1 hasta la última columna/fila)
      const rango = XLSX.utils.decode_range(hoja['!ref']!!);

      // Añadimos filtros automáticos al encabezado
      hoja['!autofilter'] = { ref: XLSX.utils.encode_range(rango) };

      // Ajustamos el ancho de las columnas para que no se vea todo amontonado
      hoja['!cols'] = [
        { wch: 10 }, // ID
        { wch: 30 }, // Nombre
        { wch: 20 }, // Marca
        { wch: 15 }, // Stock
        { wch: 25 }  // Proveedor
      ];

      const libro = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(libro, hoja, 'Stock');
      XLSX.writeFile(libro, 'Reporte_Stock.xlsx');
    });
  }
}

