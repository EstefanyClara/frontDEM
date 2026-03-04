import { ActivatedRouteSnapshot, Routes } from '@angular/router';
import { NovedadesComponent } from './components/novedades/novedades.component';
import { NovedadFormComponent } from './novedad-form/novedad-form.component';
import { TallerComponent } from './components/taller/taller.component';
import { LoginComponent } from './components/login/login.component';
import { ResetpasswordComponent } from './components/resetpassword/resetpassword.component';
import { AuthGuard } from './auth.guard';
import { ChangePasswordComponent } from './components/change-password/change-password.component';
import { FacturacionComponent } from './components/facturacion/facturacion.component';
import { ReporteComponent } from './components/reporte/reporte.component';
import { FacturacionFormComponent } from './components/facturacion-form/facturacion-form.component';
import { DocumentosComponent } from './components/documentos/documentos.component';
import { ComprasComponent } from './components/compras/compras.component';
import { DetallesCompraComponent } from './components/detalles-compra/detalles-compra.component';
import { InformesTecnicosComponent } from './components/informes-tecnicos/informes-tecnicos.component';
import { adminguardGuard } from './adminguard.guard';
import { MantenimientosComponent } from './components/mantenimientos/mantenimientos.component';
import { MantenimientoFormComponent } from './components/mantenimiento-form/mantenimiento-form.component';
import { StockComponent } from './components/stock/stock.component'; //Fofito agrego esto 
import { RecepcionInsumosComponent } from './components/stock/recepcion-insumos/recepcion-insumos.component';
import { SalidaInsumosComponent } from './components/stock/salida-insumos/salida-insumos.component';
import { PedidosInternosComponent } from './components/stock/pedidos-internos/pedidos-internos.component';
import { InsumosComponent } from './components/stock/insumos/insumos.component';
import { ProveedoresComponent } from './components/stock/proveedores/proveedores.component';
import { ProveedorHistorialComponent } from './components/stock/proveedores/proveedor-historial/proveedor-historial.component';
import { AjusteStockComponent } from './components/stock/ajuste-stock/ajuste-stock.component';
import { StockHistorialComponent } from './components/stock/stock-historial/stock-historial.component';

export const routes: Routes = [
  { path: 'novedades', component: NovedadesComponent, canActivate: [AuthGuard] },
  { path: 'novedadForm', component: NovedadFormComponent },
  { path: 'documentos', component: DocumentosComponent },
  { path: 'taller', component: TallerComponent, canActivate: [AuthGuard] },
  { path: 'login', component: LoginComponent },
  { path: 'reset-password', component: ResetpasswordComponent },
  { path: 'change-password', component: ChangePasswordComponent, canActivate: [AuthGuard] },
  { path: 'formulario', component: FacturacionFormComponent, canActivate: [AuthGuard] },
  { path: 'reporte', component: ReporteComponent, canActivate: [AuthGuard] },
  { path: 'facturacion', component: FacturacionComponent, canActivate: [AuthGuard] },
  { path: 'compras', component: ComprasComponent, canActivate: [AuthGuard] },
  { path: 'informes-tecnicos', component: InformesTecnicosComponent, canActivate: [AuthGuard] },
  { path: 'mantenimientos', component: MantenimientosComponent, canActivate: [AuthGuard] },
  { path: 'stock', component: StockComponent, canActivate: [AuthGuard] },
  { path: 'stock/recepcion', component: RecepcionInsumosComponent, canActivate: [AuthGuard] },
  { path: 'stock/salida', component: SalidaInsumosComponent, canActivate: [AuthGuard] },
  { path: 'stock/pedidos-internos', component: PedidosInternosComponent, canActivate: [AuthGuard] },
  { path: 'stock/insumos', component: InsumosComponent, canActivate: [AuthGuard] },
  { path: 'stock/proveedores', component: ProveedoresComponent, canActivate: [AuthGuard] },
  { path: 'stock/proveedores/:id', component: ProveedorHistorialComponent, canActivate: [AuthGuard] },
  { path: 'stock/ajuste', component: AjusteStockComponent, canActivate: [AuthGuard] },
  { path: 'stock/historial', component: StockHistorialComponent, canActivate: [AuthGuard] },
  { path: 'mantenimientos/nuevo', component: MantenimientoFormComponent, canActivate: [AuthGuard] },
  {
    path: 'mantenimientos/editar/:id',
    loadComponent: () => import('./components/mantenimiento-form/mantenimiento-form.component').then(m => m.MantenimientoFormComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'mantenimientos/detalles/:id',
    loadComponent: () => import('./components/mantenimiento-detalles/mantenimiento-detalles.component').then(m => m.MantenimientoDetallesComponent),
    canActivate: [AuthGuard]
  },

  {
    path: 'detalles-compra/:id',
    loadComponent: () =>
      import('./components/detalles-compra/detalles-compra.component')
        .then(m => m.DetallesCompraComponent)
  }
  ,
  {
    path: 'secretaria',
    loadComponent: () => import('./components/secretaria/secretaria.component').then(m => m.SecretariaComponent)
  },
  {
    path: 'new-password',
    loadComponent: () => import('./components/newpassword/newpassword.component').then(m => m.NewpasswordComponent),

  },

  {
    path: 'unauthorized',
    loadComponent: () => import('../app/components/unauthorized/unauthorized.component').then(m => m.UnauthorizedComponent)
  },
  {
    path: 'usermanagement',
    loadComponent: () => import('./components/usermanagement/usermanagement.component').then(m => m.UsermanagementComponent),
    canActivate: [adminguardGuard],
    data: {
      allowedUsernames: ['gpaz']
    }
  },
  {
    path: 'stock',
    loadComponent: () => import('./components/stock/stock.component').then(m => m.StockComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'cajamanager',
    loadComponent: () => import('./components/cajamanager/cajamanager.component').then(m => m.CajamanagerComponent),
    canActivate: [adminguardGuard],
    data: {
      allowedUsernames: ['gpaz', 'maolivera', 'mpediferro']
    }
  },
  { path: '', redirectTo: 'login', pathMatch: 'full' }
];
