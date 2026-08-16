import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { URL } from '../../environment/url';

@Component({
  selector: 'app-empresa',
  imports: [ReactiveFormsModule], 
  templateUrl: './empresa.html',
  styleUrl: './empresa.css',
})
export class Empresa {
  http = inject(HttpClient);
  fb = inject(FormBuilder); 
  
  empresas = signal<any>([]);
  
  // Controladores de la ventana Modal
  mostrarModal = signal(false);
  modoEdicion = signal(false);
  idActual = signal<number | null>(null);

  // Definición del formulario
  form: FormGroup = this.fb.group({
    name: ['', Validators.required],
    address: [''],
    phone: [''],
    schedules: [''],
    logo: [''] 
  });

  constructor() {
    this.listarEmpresas();
  }

  // --- READ ---
  listarEmpresas() {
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
      // Actualizar (PUT)
      this.http.put(`${URL}/empresas/${this.idActual()}`, datos).subscribe({
        next: () => {
          this.listarEmpresas();
          this.cerrarModal();
        },
        error: (error) => console.log(error)
      });
    } else {
      // Crear (POST)
      this.http.post(`${URL}/empresas`, datos).subscribe({
        next: () => {
          this.listarEmpresas();
          this.cerrarModal();
        },
        error: (error) => console.log(error)
      });
    }
  }

  // --- DELETE ---
  eliminar(id: number) {
    if (confirm('¿Estás seguro de que deseas eliminar esta empresa?')) {
      this.http.delete(`${URL}/empresas/${id}`).subscribe({
        next: () => this.listarEmpresas(),
        error: (error) => console.log(error)
      });
    }
  }

  // --- Funciones de la UI ---
  abrirModal(empresa?: any) {
    if (empresa) {
      this.modoEdicion.set(true);
      this.idActual.set(empresa.id);
      this.form.patchValue(empresa); // Llena el formulario con los datos
    } else {
      this.modoEdicion.set(false);
      this.idActual.set(null);
      this.form.reset();
    }
    this.mostrarModal.set(true);
  }

  cerrarModal() {
    this.mostrarModal.set(false);
    this.form.reset();
  }
}