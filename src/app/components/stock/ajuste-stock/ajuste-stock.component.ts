import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { StockService } from '../../../services/stock/stock.service';
import { AuthService } from '../../../services/auth.service';
import { NavBarComponent } from '../../nav-bar/nav-bar.component';
import { Insumo } from '../../../models/Insumo';

@Component({
  selector: 'app-ajuste-stock',
  standalone: true,
  imports: [CommonModule, FormsModule, NavBarComponent, RouterLink],
  templateUrl: './ajuste-stock.component.html',
  styleUrls: ['./ajuste-stock.component.css']
})
export class AjusteStockComponent {
  busqueda: string = '';
  insumosEncontrados: Insumo[] = [];
  insumoSeleccionado: Insumo | null = null;

  // Form fields
  nuevaCantidad: number = 0;
  nuevaImagenUrl: string = ''; // Keep for preview if needed, or remove if we only allow upload. Let's keep distinct.
  // Actually, previous HTML used 'nuevaImagen' text input. I replaced that input with file input in previous step?
  // Let's check the HTML again. I added a file input but kept the text input logic?
  // In previous HTML edit I seem to have KEPT the text input and ADDED a file input?
  // User asked "poder cargar la imagen (modificarla)".
  // Let's support file upload primarily.

  archivoImagen: File | null = null;
  motivo: string = '';

  mensaje: string = '';
  mensajeTipo: 'success' | 'danger' = 'success';

  constructor(
    private stockService: StockService,
    private authService: AuthService,
    private router: Router
  ) { }

  buscarInsumo(): void {
    if (!this.busqueda.trim()) return;

    this.stockService.searchInsumos(this.busqueda).subscribe({
      next: (insumos) => {
        this.insumosEncontrados = insumos;
        if (insumos.length === 0) {
          this.mostrarMensaje('No se encontraron insumos', 'danger');
        }
      },
      error: (err) => {
        console.error(err);
        this.mostrarMensaje('Error al buscar insumos', 'danger');
      }
    });
  }

  seleccionarInsumo(insumo: Insumo): void {
    this.insumoSeleccionado = insumo;
    this.nuevaCantidad = insumo.stock_actual;
    this.motivo = '';
    this.archivoImagen = null;
    this.insumosEncontrados = [];
    this.busqueda = '';
  }

  cancelarSeleccion(): void {
    this.insumoSeleccionado = null;
    this.mensaje = '';
  }

  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      this.archivoImagen = file;
    }
  }

  guardarAjuste(): void {
    if (!this.insumoSeleccionado) return;
    if (!this.motivo) {
      this.mostrarMensaje('Debe ingresar el motivo del ajuste', 'danger');
      return;
    }

    const usuario = this.authService.getLoggedUser();
    if (!usuario) {
      this.mostrarMensaje('Sesión no válida', 'danger');
      return;
    }

    const formData = new FormData();
    formData.append('insumo_id', this.insumoSeleccionado.id.toString());
    formData.append('cantidad_nueva', this.nuevaCantidad.toString());
    formData.append('motivo', this.motivo);
    formData.append('usuario_id', usuario.id.toString());

    if (this.archivoImagen) {
      formData.append('imagen', this.archivoImagen);
    }

    this.stockService.ajustarStock(formData).subscribe({
      next: (res) => {
        this.mostrarMensaje('Ajuste realizado con éxito', 'success');
        setTimeout(() => {
          this.cancelarSeleccion();
        }, 2000);
      },
      error: (err) => {
        console.error(err);
        this.mostrarMensaje(err.error?.message || 'Error al guardar el ajuste', 'danger');
      }
    });
  }

  mostrarMensaje(texto: string, tipo: 'success' | 'danger'): void {
    this.mensaje = texto;
    this.mensajeTipo = tipo;
    setTimeout(() => this.mensaje = '', 5000);
  }
}
