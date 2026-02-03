/*import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { NavBarComponent } from '../../nav-bar/nav-bar.component';


@Component({
  selector: 'app-proveedores',
  standalone: true,
  imports: [CommonModule, RouterModule, NavBarComponent],
  templateUrl: './proveedores.component.html',
  styleUrls: ['./proveedores.component.css']
})
export class ProveedoresComponent implements OnInit {
  proveedores: Proveedor[] = [];
  cargando = true;
  error: string | null = null;

  constructor(
    private router: Router,
    private proveedoresService: ProveedoresService
  ) {}

  ngOnInit(): void {
    this.cargarProveedores();
  }

  cargarProveedores(): void {
    this.cargando = true;
    this.error = null;
    this.recepcionService.listarProveedores().subscribe({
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

  volver(): void {
    this.router.navigate(['/stock']);
  }
}*/
