import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NavBarComponent } from '../../nav-bar/nav-bar.component';
import { StockService } from '../../../services/stock/stock.service';
import * as XLSX from 'xlsx';

@Component({
    selector: 'app-stock-historial',
    standalone: true,
    imports: [CommonModule, FormsModule, NavBarComponent, RouterLink],
    templateUrl: './stock-historial.component.html',
    styleUrls: ['./stock-historial.component.css']
})
export class StockHistorialComponent implements OnInit {
    historial: any[] = [];
    historialFiltrado: any[] = [];
    cargando = true;
    filtroBusqueda: string = '';
    filtroTipo: string = '';

    // Date Filters
    fechaDesde: string = '';
    fechaHasta: string = '';

    // Tabs logic
    tabActiva: 'movimientos' | 'compras' = 'movimientos';

    // Compras Tab Data
    insumos: any[] = [];
    insumosFiltrados: any[] = [];

    constructor(private stockService: StockService) { }

    ngOnInit(): void {
        this.cargarHistorial();
        this.cargarInsumos();
    }

    cambiarTab(tab: 'movimientos' | 'compras'): void {
        this.tabActiva = tab;
        this.filtrar(); // Re-apply filter when switching tabs
    }

    cargarHistorial(): void {
        this.cargando = true;
        this.stockService.getHistorialGlobal().subscribe({
            next: (data) => {
                this.historial = data;
                this.historialFiltrado = data;
                this.cargando = false;
            },
            error: (err) => {
                console.error(err);
                this.cargando = false;
            }
        });
    }

    cargarInsumos(): void {
        // If we already loaded them, just filter
        if (this.insumos.length > 0) {
            this.filtrar();
            return;
        }

        this.stockService.getInsumos().subscribe({
            next: (data) => {
                // Initialize expanded state and history for each insumo. 
                // We add 'expandido', 'historialCompras', 'cargandoHistorial' to the object.
                this.insumos = data.map((i: any) => ({
                    ...i,
                    expandido: false,
                    historialCompras: [],
                    cargandoHistorial: false
                }));
                this.insumosFiltrados = this.insumos;
            },
            error: (err) => console.error(err)
        });
    }

    toggleHistorialCompra(insumo: any): void {
        insumo.expandido = !insumo.expandido;

        if (insumo.expandido && (!insumo.historialCompras || insumo.historialCompras.length === 0)) {
            insumo.cargandoHistorial = true;
            this.stockService.getHistorialCompraInsumo(insumo.id).subscribe({
                next: (data) => {
                    insumo.historialCompras = data;
                    insumo.cargandoHistorial = false;
                },
                error: (err) => {
                    console.error(err);
                    insumo.cargandoHistorial = false;
                }
            });
        }
    }

    filtrar(): void {
        const term = this.filtroBusqueda.toLowerCase();

        if (this.tabActiva === 'movimientos') {
            this.historialFiltrado = this.historial.filter(item => {
                const matchTipo = this.filtroTipo ? item.tipo === this.filtroTipo : true;
                const matchBusqueda = !term ||
                    (item.insumo && item.insumo.toLowerCase().includes(term)) ||
                    (item.entidad && item.entidad.toLowerCase().includes(term)) ||
                    (item.usuario && item.usuario.toLowerCase().includes(term));

                // Date Filter
                let matchFecha = true;
                if (this.fechaDesde || this.fechaHasta) {
                    const fechaItem = new Date(item.fecha);
                    if (this.fechaDesde) {
                        matchFecha = matchFecha && fechaItem >= new Date(this.fechaDesde);
                    }
                    if (this.fechaHasta) {
                        // Set end date to end of day
                        const endDate = new Date(this.fechaHasta);
                        endDate.setHours(23, 59, 59, 999);
                        matchFecha = matchFecha && fechaItem <= endDate;
                    }
                }

                return matchTipo && matchBusqueda && matchFecha;
            });
        } else {
            // Filtrado para tab Compras
            this.insumosFiltrados = this.insumos.filter(insumo => {
                return !term ||
                    insumo.nombre.toLowerCase().includes(term) ||
                    insumo.marca.toLowerCase().includes(term) ||
                    (insumo.codigo_arce && insumo.codigo_arce.toLowerCase().includes(term));
            });
        }
    }

    exportarExcel(): void {
        const dataToExport = this.tabActiva === 'movimientos'
            ? this.historialFiltrado.map(h => ({
                Fecha: new Date(h.fecha).toLocaleDateString() + ' ' + new Date(h.fecha).toLocaleTimeString(),
                Tipo: h.tipo,
                Insumo: h.insumo,
                Marca: h.marca,
                Cantidad: (h.tipo === 'SALIDA' ? '-' : '+') + h.cantidad,
                Entidad: h.entidad,
                Usuario: h.usuario,
                Detalle: h.detalle
            }))
            : this.insumosFiltrados.map(i => ({
                Nombre: i.nombre,
                Marca: i.marca,
                Codigo_Arce: i.codigo_arce,
                Stock_Actual: i.stock_actual,
                Ultimo_Proveedor: i.ultimo_proveedor
            }));

        const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(dataToExport);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, this.tabActiva === 'movimientos' ? 'Movimientos' : 'Insumos');

        XLSX.writeFile(wb, `Historial_${this.tabActiva}_${new Date().getTime()}.xlsx`);
    }
}
