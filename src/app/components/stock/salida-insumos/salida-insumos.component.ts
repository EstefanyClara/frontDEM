import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { NavBarComponent } from '../../nav-bar/nav-bar.component';
import { Insumo } from '../../../models/Insumo';
import { StockService } from '../../../services/stock/stock.service';


@Component({
  selector: 'app-salida-insumos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, NavBarComponent],
  templateUrl: './salida-insumos.component.html',
  styleUrls: ['./salida-insumos.component.css']
})
export class SalidaInsumosComponent implements OnInit {
  salidaForm: FormGroup;
  submitted = false;
  insumoEncontrado: Insumo | null = null;
  resultadosBusqueda: Insumo[] = [];
  mensajeErrorBusqueda: string | null = null;
  procesando = false;
  servicios: any[] = [];
  mostrarOtroServicio = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private stockService: StockService
  ) {
    this.salidaForm = this.fb.group({
      terminoBusqueda: ['', Validators.required],
      servicio: ['', Validators.required], // Dropdown ID or 'OTRO'
      servicioNuevo: [''], // Text input for new service
      cantidad: [null, [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit(): void {
    this.cargarServicios();

    // Listen to changes to toggle 'Otro' input
    this.salidaForm.get('servicio')?.valueChanges.subscribe(value => {
      this.mostrarOtroServicio = value === 'OTRO';
      const servicioNuevoControl = this.salidaForm.get('servicioNuevo');
      if (this.mostrarOtroServicio) {
        servicioNuevoControl?.setValidators([Validators.required]);
      } else {
        servicioNuevoControl?.clearValidators();
      }
      servicioNuevoControl?.updateValueAndValidity();
    });
  }

  cargarServicios() {
    this.stockService.getServicios().subscribe({
      next: (data) => this.servicios = data,
      error: (err) => console.error('Error cargando servicios', err)
    });
  }

  buscarInsumo(): void {
    this.mensajeErrorBusqueda = null;
    this.insumoEncontrado = null;
    this.resultadosBusqueda = [];

    const termino = this.salidaForm.get('terminoBusqueda')?.value;
    if (!termino) {
      this.mensajeErrorBusqueda = 'Ingrese una marca, nombre o código para buscar.';
      return;
    }

    // Primero intentamos buscar exacto por ID si es numérico
    if (!isNaN(Number(termino))) {
      this.stockService.getInsumoPorId(Number(termino)).subscribe({
        next: (insumo) => {
          if (insumo) {
            this.seleccionarInsumo(insumo);
          } else {
            // Si no encuentra por ID, busca por texto
            this.busquedaGeneral(termino);
          }
        },
        error: () => this.busquedaGeneral(termino)
      });
    } else {
      this.busquedaGeneral(termino);
    }
  }

  busquedaGeneral(termino: string) {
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
    this.resultadosBusqueda = []; // Limpiar lista
  }

  generarReciboPDF(): void {
    this.submitted = true;
    if (this.salidaForm.invalid || !this.insumoEncontrado) {
      return;
    }

    const { servicio, servicioNuevo, cantidad } = this.salidaForm.value;

    if (cantidad > this.insumoEncontrado.stock_actual) {
      alert('Stock insuficiente');
      return;
    }

    // Determine payload
    let servicioId: number | undefined;
    let servicioNombre: string | undefined;
    let nombreServicioParaPDF = '';

    if (servicio === 'OTRO') {
      servicioNombre = servicioNuevo;
      nombreServicioParaPDF = servicioNuevo;
    } else {
      servicioId = Number(servicio);
      const servObj = this.servicios.find(s => s.id == servicioId);
      nombreServicioParaPDF = servObj ? servObj.nombre : 'Desconocido';
    }

    this.procesando = true;
    // 1. Descontar stock en backend
    this.stockService.registrarSalida(this.insumoEncontrado.id, cantidad, servicioNombre, undefined, servicioId).subscribe({
      next: (response: any) => {
        this.procesando = false;
        // 2. Generar PDF con nro_recibo
        const nroRecibo = response.nro_recibo || '-';
        this.imprimirPDF(nombreServicioParaPDF, cantidad, nroRecibo);

        // 3. Resetear
        this.insumoEncontrado = null;
        this.salidaForm.reset();
        this.submitted = false;
        // Reload services to include any newly created one
        if (servicio === 'OTRO') {
          this.cargarServicios();
        }
      },
      error: (err) => {
        this.procesando = false;
        alert('Error al registrar salida: ' + (err.error?.message || 'Error desconocido'));
      }
    });
  }

  imprimirPDF(servicio: string, cantidad: number, nroRecibo: string) {
    const ventana = window.open('', '_blank', 'width=800,height=600');
    if (!ventana) return;

    if (!this.insumoEncontrado) return; // Safety check

    ventana.document.write(`
      <html>
        <head>
          <title>Recibo de salida de insumos</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; }
            h1 { font-size: 20px; margin-bottom: 16px; border-bottom: 2px solid #333; padding-bottom: 10px; }
            .info-table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
            .info-table td { padding: 8px; border-bottom: 1px solid #ddd; }
            .info-table td:first-child { font-weight: bold; width: 150px; background-color: #f9f9f9; }
            .img-container { text-align: center; margin: 20px 0; }
            img { max-width: 200px; max-height: 200px; border: 1px solid #ddd; padding: 4px; }
            .firma { margin-top: 60px; display: flex; justify-content: space-between; }
            .firma-box { text-align: center; width: 40%; }
            .firma-linea { border-top: 1px solid #000; margin-top: 40px; margin-bottom: 5px; }
          </style>
        </head>
        <body>
          <h1>Recibo de Entrega de Insumo. Recibo Nº: ${nroRecibo}</h1>
          
          <table class="info-table">
            <tr><td>Fecha:</td><td>${new Date().toLocaleString()}</td></tr>
            <tr><td>Código Insumo:</td><td>${this.insumoEncontrado.id}</td></tr>
            <tr><td>Nombre:</td><td>${this.insumoEncontrado.nombre}</td></tr>
            <tr><td>Marca:</td><td>${this.insumoEncontrado.marca}</td></tr>
            <tr><td>Servicio Destino:</td><td>${servicio}</td></tr>
            <tr><td>Cantidad Retirada:</td><td>${cantidad}</td></tr>
          </table>

          <div class="firma">
            <div class="firma-box">
              <div class="firma-linea"></div>
              <p>Firma de quien recibe</p>
            </div>
            <div class="firma-box">
              <div class="firma-linea"></div>
              <p>Firma de responsable de stock</p>
            </div>
          </div>
          <script>
            window.print();
            window.onfocus = function() { window.close(); }
          </script>
        </body>
      </html>
    `);
    ventana.document.close();
  }

  cancelar(): void {
    this.router.navigate(['/stock']);
  }
  volver(): void {
    this.router.navigate(['/stock']);
  }
}

