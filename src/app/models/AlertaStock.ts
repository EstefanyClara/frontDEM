import { Insumo } from "./Insumo";

export interface AlertaStock {
    id: number;
    insumo: Insumo;
    stockActual: number;
    stockMinimo: number;
    proveedor: string;
}