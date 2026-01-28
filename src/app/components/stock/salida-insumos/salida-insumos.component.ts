import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { NavBarComponent } from '../../nav-bar/nav-bar.component';
import { Insumo, StockService } from '../../../services/stock.service';

@Component({
  selector: 'app-salida-insumos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, NavBarComponent],
  templateUrl: './salida-insumos.component.html',
  styleUrls: ['./salida-insumos.component.css']
})
export class SalidaInsumosComponent {
  salidaForm: FormGroup;
  submitted = false;
  insumoEncontrado: Insumo | null = null;
  stockRestante: number | null = null;
  mensajeErrorBusqueda: string | null = null;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private stockService: StockService
  ) {
    this.salidaForm = this.fb.group({
      terminoBusqueda: ['', Validators.required], // marca o código
      servicio: ['', Validators.required],
      cantidad: [null, [Validators.required, Validators.min(1)]]
    });
  }

  buscarInsumo(): void {
    this.mensajeErrorBusqueda = null;
    this.insumoEncontrado = null;
    this.stockRestante = null;

    const termino = this.salidaForm.get('terminoBusqueda')?.value;
    if (!termino) {
      this.mensajeErrorBusqueda = 'Ingrese una marca o un código para buscar.';
      return;
    }

    this.stockService.buscarInsumoPorCodigoOMarca(termino).subscribe(insumo => {
      if (!insumo) {
        this.mensajeErrorBusqueda = 'No se encontró un insumo con ese dato.';
        return;
      }
      this.insumoEncontrado = insumo;
    });
  }

  generarReciboPDF(): void {
    if (!this.insumoEncontrado || this.salidaForm.invalid) {
      return;
    }

    const { servicio, cantidad } = this.salidaForm.value;

    const ventana = window.open('', '_blank', 'width=800,height=600');
    if (!ventana) {
      return;
    }

    ventana.document.write(`
      <html>
        <head>
          <title>Recibo de salida de insumos</title>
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
          <h1>Recibo de salida de insumos</h1>
          <table>
            <tr><td><strong>Fecha:</strong></td><td>${new Date().toLocaleString()}</td></tr>
            <tr><td><strong>Código:</strong></td><td>${this.insumoEncontrado.codigo}</td></tr>
            <tr><td><strong>Marca:</strong></td><td>${this.insumoEncontrado.marca}</td></tr>
            <tr><td><strong>Detalles:</strong></td><td>${this.insumoEncontrado.detalles}</td></tr>
            <tr><td><strong>Servicio:</strong></td><td>${servicio}</td></tr>
            <tr><td><strong>Cantidad entregada:</strong></td><td>${cantidad}</td></tr>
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

  confirmarSalida(): void {
    this.submitted = true;
    if (this.salidaForm.invalid || !this.insumoEncontrado) {
      return;
    }

    const { cantidad, servicio } = this.salidaForm.value;

    this.stockService.registrarSalida(this.insumoEncontrado, cantidad, servicio).subscribe(res => {
      this.stockRestante = res.stockRestante;

      if (this.stockRestante < 0) {
        alert('La cantidad a retirar supera el stock disponible.');
        return;
      }

      if (this.stockRestante < 30) {
        alert('Atención: el stock de este insumo quedó por debajo de 30 unidades.');
      }

      // Opcional: redirigir de nuevo al panel de stock
      this.router.navigate(['/stock']);
    });
  }

  cancelar(): void {
    this.router.navigate(['/stock']);
  }
}

