import { Routes } from '@angular/router';
import { Producto } from './producto/producto/producto';
import { Empresa } from './empresa/empresa/empresa';

export const routes: Routes = [
    { path: '', redirectTo: 'productos', pathMatch: 'full' },

    {path: 'productos', component: Producto},
    {path: 'empresas', component: Empresa},
];
