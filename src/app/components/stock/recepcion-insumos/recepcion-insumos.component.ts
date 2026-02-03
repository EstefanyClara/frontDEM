import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { NavBarComponent } from '../../nav-bar/nav-bar.component';
import {
  RecepcionInsumosService,
  Proveedor,
  InsumoBD
} from '../../../services/stock/recepcion-insumos.service';
import { switchMap } from 'rxjs';

@Component({
  selector: 'app-recepcion-insumos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, NavBarComponent],
  templateUrl: './recepcion-insumos.component.html',
  styleUrls: ['./recepcion-insumos.component.css']
})
export class RecepcionInsumosComponent {
  recepcionForm: FormGroup;
  submitted = false;
  qrData: string | null = null;
  guardando = false;
  mensajeError: string | null = null;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private recepcionService: RecepcionInsumosService
  ) {
    this.recepcionForm = this.fb.group({
      nombre: ['', Validators.required],
      marca: ['', Validators.required],
      detalles: ['', Validators.required],
      cantidad: [null, [Validators.required, Validators.min(1)]],
      precioTotal: [null, [Validators.required, Validators.min(0)]],
      fechaCompra: [this.fechaHoy(), Validators.required],
      proveedor: ['', Validators.required],
      contacto: [''], // para crear proveedor si no existe
      equipo: [''],
      imagen: [null],
      tipoInsumo: ['Original', Validators.required], // Original | Compatible
      origen: ['licitatoria', Validators.required], // licitatoria -> Licitación, fondo_rotatorio -> Fondo Rotatorio
      detalleLicitacion: ['']
    });
  }

  private fechaHoy(): string {
    const d = new Date();
    return d.toISOString().slice(0, 10);
  }

  onImagenChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      this.recepcionForm.patchValue({ imagen: file });
    }
  }

  onOrigenChange(): void {
    const origen = this.recepcionForm.get('origen')?.value;
    const detalleCtrl = this.recepcionForm.get('detalleLicitacion');
    if (origen === 'licitatoria') {
      detalleCtrl?.setValidators([Validators.required]);
    } else {
      detalleCtrl?.clearValidators();
      detalleCtrl?.setValue('');
    }
    detalleCtrl?.updateValueAndValidity();
  }

  onSubmit(): void {
    this.submitted = true;
    this.mensajeError = null;
    if (this.recepcionForm.invalid) {
      return;
    }

    const formValue = this.recepcionForm.value;
    const nombreProveedor = (formValue.proveedor || '').trim();
    const contacto = (formValue.contacto || '').trim();
    const nombreInsumo = (formValue.nombre || '').trim();
    const marca = (formValue.marca || '').trim();
    const detalles = (formValue.detalles || '').trim();
    const cantidad = Number(formValue.cantidad);
    const precioTotal = Number(formValue.precioTotal);
    const fechaCompra = formValue.fechaCompra;
    const tipoInsumo = formValue.tipoInsumo === 'Compatible' ? 'Compatible' : 'Original';
    const tipoCompra = formValue.origen === 'licitatoria' ? 'Licitación' : 'Fondo Rotatorio';
    const numeroCompra = formValue.origen === 'licitatoria' ? (formValue.detalleLicitacion || '').trim() : undefined;

    this.guardando = true;

    this.recepcionService
      .obtenerOCrearProveedor(nombreProveedor, contacto)
      .pipe(
        switchMap((proveedor: Proveedor) => {
          if (!proveedor || !proveedor.id) {
            throw new Error('No se pudo obtener o crear el proveedor.');
          }
          return this.recepcionService.buscarInsumoPorNombre(nombreInsumo).pipe(
            switchMap((insumo: InsumoBD | null) => {
              if (insumo) {
                return this.recepcionService.registrarCompra({
                  insumo_id: insumo.id,
                  proveedor_id: proveedor.id,
                  fecha_compra: fechaCompra,
                  cantidad,
                  precio_total: precioTotal,
                  tipo_origen: tipoInsumo as 'Original' | 'Compatible',
                  tipo_compra: tipoCompra as 'Licitación' | 'Fondo Rotatorio',
                  numero_compra: numeroCompra
                });
              }
              return this.recepcionService.crearInsumo({
                nombre: nombreInsumo,
                marca: marca || undefined,
                descripcion: detalles || undefined
              }).pipe(
                switchMap((nuevo: InsumoBD) =>
                  this.recepcionService.registrarCompra({
                    insumo_id: nuevo.id,
                    proveedor_id: proveedor.id,
                    fecha_compra: fechaCompra,
                    cantidad,
                    precio_total: precioTotal,
                    tipo_origen: tipoInsumo as 'Original' | 'Compatible',
                    tipo_compra: tipoCompra as 'Licitación' | 'Fondo Rotatorio',
                    numero_compra: numeroCompra
                  })
                )
              );
            })
          );
        })
      )
      .subscribe({
        next: () => {
          this.guardando = false;
          this.recepcionForm.reset({
            origen: 'licitatoria',
            tipoInsumo: 'Original',
            fechaCompra: this.fechaHoy()
          });
          this.submitted = false;
          this.qrData = null;
          this.router.navigate(['/stock']);
        },
        error: (err) => {
          this.guardando = false;
          this.mensajeError = err?.error?.message || err?.message || 'Error al guardar la recepción.';
        }
      });
  }

  generarQR(): void {
    this.submitted = true;
    if (this.recepcionForm.invalid) {
      return;
    }
    const formValue = this.recepcionForm.value;
    const qrPayload = {
      nombre: formValue.nombre,
      marca: formValue.marca,
      detalles: formValue.detalles,
      cantidad: formValue.cantidad,
      proveedor: formValue.proveedor,
      equipo: formValue.equipo,
      origen: formValue.origen,
      detalleLicitacion: formValue.origen === 'licitatoria' ? formValue.detalleLicitacion : null
    };
    this.qrData = JSON.stringify(qrPayload);
  }

  cancelar(): void {
    this.router.navigate(['/stock']);
  }
  volver(): void {
    this.router.navigate(['/stock']);
  }
}
