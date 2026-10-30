import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { ConfirmModalComponent } from '../../components/confirm-modal/confirm-modal';

// validador personalizado para que las contraseñas coincidan
function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('contrasena');
  const confirmPassword = control.get('repetirContrasena');
  if (password && confirmPassword && password.value !== confirmPassword.value) {
    return { passwordsMismatch: true };
  }
  return null;
}

@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, ConfirmModalComponent],
  templateUrl: './registro.html',
  styleUrls: ['./registro.scss']
})
export class RegistroComponent {
  registroForm: FormGroup;
  imagenSeleccionada: File | null = null;
  mostrarModal: boolean = false;
  mensajeModal: string = '';

  constructor(private fb: FormBuilder, private router: Router) {
    this.registroForm = this.fb.group({
      nombre: ['', Validators.required],
      apellido: ['', Validators.required],
      correo: ['', [Validators.required, Validators.email]],
      nombreUsuario: ['', Validators.required],
      contrasena: ['', [Validators.required, Validators.pattern(/^(?=.*[A-Z])(?=.*\d).{8,}$/)]],
      repetirContrasena: ['', Validators.required],
      fechaNacimiento: ['', Validators.required],
      descripcionBreve: ['', Validators.required],
      imagenPerfil: [null] 
    }, { validators: passwordMatchValidator });
  }

  onFileChange(event: any) {
    if (event.target.files.length > 0) {
      this.imagenSeleccionada = event.target.files[0];
    }
  }

  onSubmit() {
    if (this.registroForm.invalid) {
      this.registroForm.markAllAsTouched();
      this.mensajeModal = 'Por favor, completa correctamente todos los campos obligatorios.';
      this.mostrarModal = true;
      return;
    }
    
    // Acá voy a conectar con NestJS. Por ahora simulamos éxito.
    this.mensajeModal = '¡Registro exitoso! Redirigiendo al login...';
    this.mostrarModal = true;
  }

  manejarRespuestaModal(confirmado: boolean) {
    this.mostrarModal = false;
    if (this.registroForm.valid) {
      this.router.navigate(['/login']);
    }
  }
}