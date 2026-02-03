import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { NavBarComponent } from '../nav-bar/nav-bar.component';
import { StockService } from '../../services/stock/stock.service';
import * as XLSX from 'xlsx';
import { Insumo } from '../../models/Insumo';
import { AlertaStock } from '../../models/AlertaStock';


@Component({
  selector: 'app-stock',
  standalone: true,
  imports: [CommonModule, RouterModule, NavBarComponent],
  templateUrl: './stock.component.html',
  styleUrls: ['./stock.component.css']
})
export class StockComponent {
  alertasBajoStock: AlertaStock[] = [];

  constructor(private router: Router, private stockService: StockService) {
    this.stockService.getAlertasBajoStock().subscribe((alertas: AlertaStock[]) => {
      this.alertasBajoStock = alertas;
    });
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

  onImportarExcel(): void {
    this.stockService.getInsumos().subscribe((insumos: Insumo[]) => {
      if (!insumos || !insumos.length) return;

      const datos = insumos.map((i: Insumo) => ({
        'ID': i.id,
        'Nombre': i.nombre,
        'Marca': i.marca,
        'Stock Actual': i.stock_actual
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
        { wch: 15 }  // Stock
      ];

      const libro = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(libro, hoja, 'Stock');
      XLSX.writeFile(libro, 'Reporte_Stock.xlsx');
    });
  }
}

