import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';


@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule],
  styleUrl: './registro.scss',
  templateUrl: './registro.html',
})
export class RegistroComponent {
  registroForm: FormGroup;
  imagenSeleccionada: File | null = null;

  constructor(private fb: FormBuilder) {
    this.registroForm = this.fb.group({
      nombre: ['', Validators.required],
      apellido: ['', Validators.required],
      correo: ['', [Validators.required, Validators.email]],
      nombreUsuario: ['', Validators.required],
      contrasena: ['', [
        Validators.required, 
        Validators.pattern(/^(?=.*[A-Z])(?=.*\d).{8,}$/)
      ]],
      repetirContrasena: ['', Validators.required],
      fechaNacimiento: ['', Validators.required],
      descripcionBreve: ['', Validators.required],
      imagenPerfil: [null] 
    });
  }

  onFileChange(event: any) {
    if (event.target.files.length > 0) {
      this.imagenSeleccionada = event.target.files[0];
    }
  }

  //  agregar una validación cruzada para que las contraseñas coincidan
}
