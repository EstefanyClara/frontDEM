import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NavBarComponent } from '../../nav-bar/nav-bar.component';
import { Producto, StockService } from '../../../services/stock.service';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, RouterModule, NavBarComponent],
  templateUrl: './productos.component.html',
  styleUrls: ['./productos.component.css']
})
export class ProductosComponent implements OnInit {
  productos: Producto[] = [];
  vista: 'grid' | 'lista' = 'grid';
  productoSeleccionado: Producto | null = null;
  mostrarModal = false;

  constructor(private stockService: StockService) {}

  ngOnInit(): void {
    const guardada = localStorage.getItem('preferencia_vista') as 'grid' | 'lista';
    this.vista = guardada || 'grid';

    this.stockService.obtenerProductos().subscribe(p => {
    this.productos = p;
    });
  }

  cambiarVista(nuevaVista: 'grid' | 'lista'): void {
    this.vista = nuevaVista;
    localStorage.setItem('preferencia_vista', nuevaVista);
  }

  abrirDetalle(producto: Producto): void {
    this.productoSeleccionado = producto;
    this.mostrarModal = true;
  }

  cerrarModal(): void {
    this.mostrarModal = false;
    this.productoSeleccionado = null;
  }
}

