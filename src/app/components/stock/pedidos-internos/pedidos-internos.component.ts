import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { NavBarComponent } from '../../nav-bar/nav-bar.component';
import { Insumo } from '../../../models/Insumo';
import { StockService } from '../../../services/stock/stock.service';

@Component({
  selector: 'app-pedidos-internos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, NavBarComponent],
  templateUrl: './pedidos-internos.component.html',
  styleUrls: ['./pedidos-internos.component.css']
})
export class PedidosInternosComponent {
  pedidoForm: FormGroup;
  submitted = false;
  insumoEncontrado: Insumo | null = null;
  stockRestante: number | null = null;
  mensajeErrorBusqueda: string | null = null;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private stockService: StockService
  ) {
    this.pedidoForm = this.fb.group({
      terminoBusqueda: ['', Validators.required], // marca o código
      servicio: ['', Validators.required],
      numeroFichaTecnica: ['', Validators.required],
      cantidad: [null, [Validators.required, Validators.min(1)]]
    });
  }

  buscarInsumo(): void {
    this.mensajeErrorBusqueda = null;
    this.insumoEncontrado = null;
    this.stockRestante = null;

    const termino = this.pedidoForm.get('terminoBusqueda')?.value;
    if (!termino) {
      this.mensajeErrorBusqueda = 'Ingrese una marca o un código para buscar.';
      return;
    }

    this.stockService.getInsumoPorId(termino).subscribe(insumo => {
      if (!insumo) {
        this.mensajeErrorBusqueda = 'No se encontró un insumo con ese dato.';
        return;
      }
      this.insumoEncontrado = insumo;
    });
  }

  generarReciboPDF(): void {
    if (!this.insumoEncontrado || this.pedidoForm.invalid) {
      return;
    }

    const { servicio, cantidad, numeroFichaTecnica } = this.pedidoForm.value;

    const ventana = window.open('', '_blank', 'width=800,height=600');
    if (!ventana) {
      return;
    }

    ventana.document.write(`
      <html>
        <head>
          <title>Pedido interno de insumos</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; }
            h1 { font-size: 20px; margin-bottom: 16px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
            td { padding: 8px; border-bottom: 1px solid #ddd; }
            .firma { margin-top: 40px; }
            .firma-linea { border-top: 1px solid #000; width: 260px; margin-top: 40px; }
          </style>
        </head>
        <body>
          <h1>Pedido interno de insumos</h1>
          <table>
            <tr><td><strong>Fecha:</strong></td><td>${new Date().toLocaleString()}</td></tr>
            <tr><td><strong>Nº Ficha técnica:</strong></td><td>${numeroFichaTecnica}</td></tr>
            <tr><td><strong>Código:</strong></td><td>${this.insumoEncontrado.id}</td></tr>
            <tr><td><strong>Marca:</strong></td><td>${this.insumoEncontrado.marca}</td></tr>
            <tr><td><strong>Detalles:</strong></td><td>${this.insumoEncontrado.nombre}</td></tr>
            <tr><td><strong>Servicio solicitante:</strong></td><td>${servicio}</td></tr>
            <tr><td><strong>Cantidad solicitada:</strong></td><td>${cantidad}</td></tr>
          </table>

          <div class="firma">
            <p>Firma de quien recibe el insumo:</p>
            <div class="firma-linea"></div>
          </div>
          <script>
            window.print();
          </script>
        </body>
      </html>
    `);
    ventana.document.close();
  }

  confirmarPedido(): void {
    this.submitted = true;
    if (this.pedidoForm.invalid || !this.insumoEncontrado) {
      return;
    }

    const { cantidad, servicio } = this.pedidoForm.value;

    /*this.stockService.registrarSalida(this.insumoEncontrado, cantidad, servicio).subscribe(res => {
      this.stockRestante = res.stockRestante;

      if (this.stockRestante < 0) {
        alert('La cantidad solicitada supera el stock disponible.');
        return;
      }

      if (this.stockRestante < 30) {
        alert('Atención: el stock de este insumo quedó por debajo de 30 unidades.');
      }

      this.router.navigate(['/stock']);
    });*/
  }

  cancelar(): void {
    this.router.navigate(['/stock']);
  }
  volver(): void {
    this.router.navigate(['/stock']);
  }
}

