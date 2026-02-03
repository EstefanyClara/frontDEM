import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { NavBarComponent } from '../../nav-bar/nav-bar.component';
import { Insumo } from '../../../models/Insumo';
import { StockService } from '../../../services/stock/stock.service';
import { Proveedor } from '../../../models/Proveedor';


@Component({
  selector: 'app-insumos',
  standalone: true,
  imports: [CommonModule, RouterModule, NavBarComponent],
  templateUrl: './insumos.component.html',
  styleUrls: ['./insumos.component.css']
})
export class InsumosComponent implements OnInit {
  insumos: Insumo[] = [];
  vista: 'grid' | 'lista' = 'grid';
  insumoSeleccionado: Insumo | null = null;
  mostrarModal = false;
  proveedores: Proveedor[] = [];

  constructor(private stockService: StockService, private router: Router) { }

  ngOnInit(): void {
    const guardada = localStorage.getItem('preferencia_vista') as 'grid' | 'lista';
    this.vista = guardada || 'grid';

    this.stockService.getInsumos().subscribe(i => {
      this.insumos = i;
    });
  }

  cambiarVista(nuevaVista: 'grid' | 'lista'): void {
    this.vista = nuevaVista;
    localStorage.setItem('preferencia_vista', nuevaVista);
  }

  abrirDetalle(insumo: Insumo): void {
    this.insumoSeleccionado = insumo;
    this.mostrarModal = true;
  }

  cerrarModal(): void {
    this.mostrarModal = false;
    this.insumoSeleccionado = null;
  }
  volver(): void {
    this.router.navigate(['/stock']);
  }
}

