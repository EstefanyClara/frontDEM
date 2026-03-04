import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { StockService } from '../../../../services/stock/stock.service';
import { NavBarComponent } from '../../../nav-bar/nav-bar.component';
import { DatePipe, CurrencyPipe } from '@angular/common';

import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

@Component({
    selector: 'app-proveedor-historial',
    standalone: true,
    imports: [CommonModule, RouterModule, NavBarComponent, DatePipe, CurrencyPipe],
    templateUrl: './proveedor-historial.component.html',
    styleUrls: ['./proveedor-historial.component.css']
})
export class ProveedorHistorialComponent implements OnInit {
    proveedor: any = null;
    historial: any[] = [];
    cargando = true;
    error: string | null = null;
    proveedorId: number | null = null;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private stockService: StockService,
        private sanitizer: DomSanitizer
    ) { }

    ngOnInit(): void {
        const idParam = this.route.snapshot.paramMap.get('id');
        if (idParam) {
            this.proveedorId = +idParam;
            this.cargarHistorial(this.proveedorId);
        } else {
            this.error = 'ID de proveedor no válido.';
            this.cargando = false;
        }
    }

    cargarHistorial(id: number): void {
        this.cargando = true;
        this.error = null;
        this.stockService.getProveedorHistorial(id).subscribe({
            next: (data) => {
                this.proveedor = data.proveedor;
                this.historial = data.historial || [];
                this.cargando = false;
            },
            error: (err) => {
                console.error(err);
                this.error = 'No se pudo cargar el historial del proveedor.';
                this.cargando = false;
            }
        });
    }

    volver(): void {
        this.router.navigate(['/stock/proveedores']);
    }

    sanitizeImage(base64Image: string): SafeUrl {
        return this.sanitizer.bypassSecurityTrustUrl(base64Image);
    }
}
