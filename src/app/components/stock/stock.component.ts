import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { NavBarComponent } from '../nav-bar/nav-bar.component';
import { StockService, AlertaStock } from '../../services/stock.service';
import * as XLSX from 'xlsx';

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
    this.stockService.alertas$.subscribe(alertas => {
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

  onProductos(): void {
    this.router.navigate(['/stock/productos']);
  }

  onImportarExcel(): void {
    this.stockService.obtenerProductos().subscribe(productos => {
      if (!productos || !productos.length) return;
  
      const datos = productos.map(p => ({
        'ID': p.id,
        'Nombre': p.nombre,
        'Marca': p.marca,
        'Stock Actual': p.stockActual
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

