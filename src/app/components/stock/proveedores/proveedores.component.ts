import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { NavBarComponent } from '../../nav-bar/nav-bar.component';
import { StockService } from '../../../services/stock/stock.service';


@Component({
  selector: 'app-proveedores',
  standalone: true,
  imports: [CommonModule, RouterModule, NavBarComponent],
  templateUrl: './proveedores.component.html',
  styleUrls: ['./proveedores.component.css']
})
export class ProveedoresComponent implements OnInit {
  proveedores: any[] = [];
  cargando = true;
  error: string | null = null;

  constructor(
    private router: Router,
    private stockService: StockService
  ) { }

  ngOnInit(): void {
    this.cargarProveedores();
  }

  cargarProveedores(): void {
    this.cargando = true;
    this.error = null;
    this.stockService.getProveedores().subscribe({
      next: (lista) => {
        this.proveedores = lista || [];
        this.cargando = false;
      },
      error: () => {
        this.error = 'No se pudo cargar el listado de proveedores.';
        this.proveedores = [];
        this.cargando = false;
      }
    });
  }

  verHistorial(id: number): void {
    this.router.navigate(['/stock/proveedores', id]);
  }

  volver(): void {
    this.router.navigate(['/stock']);
  }
}
