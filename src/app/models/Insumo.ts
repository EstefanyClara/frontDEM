import { Proveedor } from "./Proveedor";

export interface Insumo {
    id: number;
    nombre: string;
    marca: string;
    descripcion: string;
    stock_actual: number;
    stock_minimo: number;
    imagen: string;
    proveedor: string;
    proveedores?: Proveedor[];
    codigo_arce?: string;
}