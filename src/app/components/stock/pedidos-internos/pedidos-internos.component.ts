import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { NavBarComponent } from '../../nav-bar/nav-bar.component';
import { Insumo } from '../../../models/Insumo';
import { StockService } from '../../../services/stock/stock.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-pedidos-internos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, NavBarComponent],
  templateUrl: './pedidos-internos.component.html',
  styleUrls: ['./pedidos-internos.component.css']
})
export class PedidosInternosComponent implements OnInit {
  pedidoForm: FormGroup;
  submitted = false;
  insumoEncontrado: Insumo | null = null;
  stockRestante: number | null = null;
  mensajeErrorBusqueda: string | null = null;

  resultadosBusqueda: Insumo[] = [];
  procesando = false;
  loggedUser: any = null;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private stockService: StockService,
    private authService: AuthService
  ) {
    this.pedidoForm = this.fb.group({
      terminoBusqueda: ['', Validators.required], // marca o código
      servicio: [''], // Opcional si usamos usuario, pero mantenemos por si acaso
      numeroFichaTecnica: ['', Validators.required],
      cantidad: [null, [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit(): void {
    const user = this.authService.getLoggedUser();
    if (user) {
      this.loggedUser = user;
    }
  }

  buscarInsumo(): void {
    this.mensajeErrorBusqueda = null;
    this.resultadosBusqueda = [];
    this.insumoEncontrado = null;

    const termino = this.pedidoForm.get('terminoBusqueda')?.value;
    if (!termino) {
      this.mensajeErrorBusqueda = 'Ingrese un nombre, marca o código para buscar.';
      return;
    }

    this.stockService.buscarInsumos(termino).subscribe({
      next: (insumos) => {
        if (!insumos || insumos.length === 0) {
          this.mensajeErrorBusqueda = 'No se encontraron insumos.';
        } else if (insumos.length === 1) {
          this.seleccionarInsumo(insumos[0]);
        } else {
          this.resultadosBusqueda = insumos;
        }
      },
      error: () => {
        this.mensajeErrorBusqueda = 'Error al buscar insumos.';
      }
    });
  }

  seleccionarInsumo(insumo: Insumo) {
    this.insumoEncontrado = insumo;
    this.resultadosBusqueda = [];
  }

  generarReciboPDF(): void {
    this.submitted = true;
    if (this.pedidoForm.invalid || !this.insumoEncontrado) {
      return;
    }

    const { servicio, cantidad, numeroFichaTecnica } = this.pedidoForm.value;

    if (cantidad > this.insumoEncontrado.stock_actual) {
      alert('Stock insuficiente');
      return;
    }

    this.procesando = true;

    // Usar ID del usuario logueado si existe
    const usuarioId = this.loggedUser ? this.loggedUser.id : null;
    const servicioNombre = servicio || (this.loggedUser ? this.loggedUser.username : 'Usuario Interno');

    this.stockService.registrarSalida(this.insumoEncontrado.id, cantidad, servicioNombre, usuarioId).subscribe({
      next: () => {
        this.procesando = false;
        this.imprimirPDF(cantidad, numeroFichaTecnica, servicioNombre);
        this.limpiarFormulario();
      },
      error: (err) => {
        this.procesando = false;
        alert('Error al registrar pedido: ' + (err.error?.message || 'Error desconocido'));
      }
    });
  }

  imprimirPDF(cantidad: number, ficha: string, solicitante: string): void {
    const ventana = window.open('', '_blank', 'width=800,height=600');
    if (!ventana) return;

    const fecha = new Date().toLocaleString();
    const usuario = this.loggedUser ? this.loggedUser.username : 'Desconocido';

    ventana.document.write(`
      <html>
        <head>
          <title>Pedido Interno</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { text-align: center; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            td, th { border: 1px solid #ddd; padding: 8px; text-align: left; }
            .footer { margin-top: 40px; text-align: center; }
          </style>
        </head>
        <body>
          <h1>Comprobante de Pedido Interno</h1>
          <p><strong>Fecha:</strong> ${fecha}</p>
          <p><strong>Solicitante (Usuario):</strong> ${usuario}</p>
          <p><strong>Servicio/Detalle:</strong> ${solicitante}</p>
          <p><strong>Nº Ficha Técnica:</strong> ${ficha}</p>
          
          <table>
            <tr>
              <th>ID</th>
              <th>Insumo</th>
              <th>Marca</th>
              <th>Cantidad</th>
            </tr>
            <tr>
              <td>${this.insumoEncontrado?.id}</td>
              <td>${this.insumoEncontrado?.nombre}</td>
              <td>${this.insumoEncontrado?.marca}</td>
              <td>${cantidad}</td>
            </tr>
          </table>

          <div class="footer">
            <p>__________________________</p>
            <p>Firma Responsable</p>
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `);
    ventana.document.close();
  }

  limpiarFormulario(): void {
    this.insumoEncontrado = null;
    this.pedidoForm.reset();
    this.submitted = false;
  }

  cancelar(): void {
    this.router.navigate(['/stock']);
  }

  volver(): void {
    this.router.navigate(['/stock']);
  }
}

