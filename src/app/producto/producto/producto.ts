import { HttpClient } from '@angular/common/http';
import { Component, signal, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { URL } from '../../environment/url';

@Component({
  selector: 'app-producto',
  imports: [ReactiveFormsModule],
  templateUrl: './producto.html',
  styleUrl: './producto.css',
})
export class Producto {
  http = inject(HttpClient);
  fb = inject(FormBuilder);
  
  productos = signal<any>([]);
  empresas = signal<any>([]); 

  mostrarModal = signal(false);
  modoEdicion = signal(false);
  idActual = signal<number | null>(null);

  form: FormGroup = this.fb.group({
    name: ['', Validators.required],
    description: [''],
    price: [0, Validators.min(0)],
    stock: [0, Validators.min(0)],
    image: [''],
    empresa_id: ['', Validators.required] 
  });

  constructor() {
    this.listarProductos();
    this.cargarEmpresas();
  }

  // --- READ ---
  listarProductos() {
    this.http.get(`${URL}/productos`).subscribe({
      next: (res) => this.productos.set(res),
      error: (error) => console.log(error)
    });
  }

  cargarEmpresas() {
    this.http.get(`${URL}/empresas`).subscribe({
      next: (res) => this.empresas.set(res),
      error: (error) => console.log(error)
    });
  }

  // --- CREATE / UPDATE ---
  guardar() {
    if (this.form.invalid) return;

    const datos = this.form.value;

    if (this.modoEdicion()) {
      this.http.put(`${URL}/productos/${this.idActual()}`, datos).subscribe({
        next: () => {
          this.listarProductos();
          this.cerrarModal();
        },
        error: (error) => console.log(error)
      });
    } else {
      this.http.post(`${URL}/productos`, datos).subscribe({
        next: () => {
          this.listarProductos();
          this.cerrarModal();
        },
        error: (error) => console.log(error)
      });
    }
  }

  // --- DELETE ---
  eliminar(id: number) {
    if (confirm('¿Estás seguro de eliminar este producto?')) {
      this.http.delete(`${URL}/productos/${id}`).subscribe({
        next: () => this.listarProductos(),
        error: (error) => console.log(error)
      });
    }
  }

  // --- Funciones de la UI ---
  abrirModal(producto?: any) {
    if (producto) {
      this.modoEdicion.set(true);
      this.idActual.set(producto.id);
      this.form.patchValue(producto);
    } else {
      this.modoEdicion.set(false);
      this.idActual.set(null);
      this.form.reset({ price: 0, stock: 0 });
    }
    this.mostrarModal.set(true);
  }

  cerrarModal() {
    this.mostrarModal.set(false);
    this.form.reset();
  }
}