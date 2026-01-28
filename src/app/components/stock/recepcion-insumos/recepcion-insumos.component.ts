import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { NavBarComponent } from '../../nav-bar/nav-bar.component';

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

  constructor(private fb: FormBuilder, private router: Router) {
    this.recepcionForm = this.fb.group({
      // Id se genera automáticamente al enviar
      marca: ['', Validators.required],
      detalles: ['', Validators.required],
      cantidad: [null, [Validators.required, Validators.min(1)]],
      proveedor: ['', Validators.required],
      imagen: [null],
      origen: ['licitatoria', Validators.required], // 'licitatoria' | 'fondo_rotatorio'
      detalleLicitacion: ['']
    });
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
    if (this.recepcionForm.invalid) {
      return;
    }

    const autoId = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString();

    const formValue = this.recepcionForm.value;
    const payload = {
      id: autoId,
      ...formValue
    };

    // Aquí luego se conectará a la API / base de datos
    console.log('Recepción de insumos enviada', payload);

    // De momento solo reseteamos y volvemos a stock
    this.recepcionForm.reset({ origen: 'licitatoria' });
    this.submitted = false;
    this.qrData = null;
    this.router.navigate(['/stock']);
  }

  generarQR(): void {
    this.submitted = true;
    if (this.recepcionForm.invalid) {
      return;
    }

    const formValue = this.recepcionForm.value;

    // Estructura de datos que irá dentro del QR (texto plano)
    // En el futuro se puede cambiar el formato (JSON, URL, etc.)
    const qrPayload = {
      marca: formValue.marca,
      detalles: formValue.detalles,
      cantidad: formValue.cantidad,
      proveedor: formValue.proveedor,
      equipo: formValue.equipo,
      origen: formValue.origen,
      detalleLicitacion: formValue.origen === 'licitatoria' ? formValue.detalleLicitacion : null
    };

    this.qrData = JSON.stringify(qrPayload);
    console.log('Contenido para código QR:', this.qrData);
  }

  cancelar(): void {
    this.router.navigate(['/stock']);
  }
}

