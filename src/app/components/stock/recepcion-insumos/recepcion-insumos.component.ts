import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { NavBarComponent } from '../../nav-bar/nav-bar.component';
import { debounceTime, switchMap, distinctUntilChanged } from 'rxjs/operators';
import {
  RecepcionInsumosService,
  Proveedor,
  Insumo
} from '../../../services/stock/recepcion-insumos.service';

@Component({
  selector: 'app-recepcion-insumos',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, NavBarComponent],
  templateUrl: './recepcion-insumos.component.html',
  styleUrls: ['./recepcion-insumos.component.css']
})
export class RecepcionInsumosComponent implements OnInit {
  recepcionForm: FormGroup;
  submitted = false;
  qrData: string | null = null;
  guardando = false;
  mensajeError: string | null = null;

  // La variable debe ir aquí, no dentro del decorador @Component
  proveedoresFiltrados: Proveedor[] = [];
  imagenDeshabilitada: boolean = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private recepcionService: RecepcionInsumosService
  ) {
    this.recepcionForm = this.fb.group({
      codigo: [''], // Added based on HTML (Search by ID)
      codigo_arce: [''], // Nuevo campo ARCE
      nombre: ['', Validators.required],
      marca: ['', Validators.required],
      descripcion: [''], // Renamed from 'detalles' to match HTML
      cantidad: [null, [Validators.required, Validators.min(1)]],
      precioUnitario: [null, [Validators.required, Validators.min(0)]],
      proveedor: ['', Validators.required],
      contacto: [''], // Se llena vía autocompletado o manual
      equipo: [''],
      imagen: [null],
      tipoInsumo: ['Original', Validators.required],
      origen: ['licitatoria', Validators.required],
      detalleLicitacion: ['', Validators.required] // Requerido por defecto ya que origen inicia en 'licitatoria'
    });
  }

  buscarInsumoPorCodigo() {
    const codigo = this.recepcionForm.get('codigo')?.value;
    if (!codigo) return;

    this.recepcionService.buscarInsumoPorCodigo(codigo).subscribe(insumo => {
      if (insumo) {
        // Si existe, autocompletamos y bloqueamos para evitar cambios accidentales
        this.recepcionForm.patchValue({
          nombre: insumo.nombre,
          marca: insumo.marca,
          descripcion: insumo.descripcion,
          equipo: insumo.equipo,
          codigo_arce: insumo.codigo_arce || ''
        });
        // Opcional: deshabilitar campos para que no los editen si ya existen
        this.recepcionForm.get('nombre')?.disable();
        this.recepcionForm.get('marca')?.disable();

        // Disable codigo_arce if it exists on the insumo
        if (insumo.codigo_arce) {
          this.recepcionForm.get('codigo_arce')?.disable();
        } else {
          this.recepcionForm.get('codigo_arce')?.enable();
        }

        // Verificar si tiene imagen
        if (insumo.imagen && insumo.imagen.trim() !== '') {
          this.imagenDeshabilitada = true;
          this.recepcionForm.get('imagen')?.disable(); // Disable form control too
        } else {
          this.imagenDeshabilitada = false;
          this.recepcionForm.get('imagen')?.enable();
        }

      } else {
        // Si no existe, habilitamos por si estaban bloqueados
        this.recepcionForm.get('nombre')?.enable();
        this.recepcionForm.get('marca')?.enable();
        this.imagenDeshabilitada = false;
        this.recepcionForm.get('imagen')?.enable();
      }
    });
  }
  ngOnInit(): void {
    // Lógica de autocompletado para proveedores
    this.recepcionForm.get('proveedor')?.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(), // Evita peticiones si el texto no cambió
      switchMap((nombre: string) => {
        if (nombre && nombre.length > 2) {
          return this.recepcionService.buscarProveedores(nombre);
        }
        return [];
      })
    ).subscribe({
      next: (proveedores) => this.proveedoresFiltrados = proveedores,
      error: () => this.proveedoresFiltrados = []
    });
  }

  seleccionarProveedor(proveedor: Proveedor): void {
    this.recepcionForm.patchValue({
      proveedor: proveedor.nombre,
      contacto: proveedor.contacto
    });
    this.proveedoresFiltrados = [];
  }

  onImagenChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.recepcionForm.patchValue({ imagen: input.files[0] });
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
    if (this.recepcionForm.invalid) {
      this.recepcionForm.markAllAsTouched();
      return;
    }

    this.guardando = true;

    // Usamos FormData para empaquetar texto y archivos juntos
    const formData = new FormData();
    const val = this.recepcionForm.getRawValue(); // send even disabled fields

    // Agregamos todos los campos del formulario al FormData
    Object.keys(val).forEach(key => {
      if (val[key] !== null && val[key] !== undefined) {
        formData.append(key, val[key]);
      }
    });

    this.recepcionService.registrarCompraCompleta(formData).subscribe({
      next: (res) => {
        console.log('Todo guardado con éxito', res);
        this.router.navigate(['/stock']);
      },
      error: (err) => {
        this.guardando = false;
        this.mensajeError = err.error?.message || 'Error al procesar la compra';
      }
    });
  }


  cancelar = () => this.router.navigate(['/stock']);
  volver = () => this.router.navigate(['/stock']);
}