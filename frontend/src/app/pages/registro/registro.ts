import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { ConfirmModalComponent } from '../../components/confirm-modal/confirm-modal';
import { AuthService } from '../../services/auth';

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
  registroExitoso: boolean = false; 

  constructor(
    private fb: FormBuilder, 
    private router: Router,
    private authService: AuthService 
  ) {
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
      this.registroExitoso = false;
      return;
    }
    
    // creo el objeto FormData
    const formData = new FormData();
    const valores = this.registroForm.value;

    // agrego todos los campos de texto
    Object.keys(valores).forEach(key => {
      // excluyo campos que el backend no necesita guardar en la base de datos
      if (key !== 'repetirContrasena' && key !== 'imagenPerfil') {
        formData.append(key, valores[key]);
      }
    });

    if (this.imagenSeleccionada) {
      formData.append('file', this.imagenSeleccionada);
    }

    // envio el FormData al servicio
    this.authService.registro(formData).subscribe({
      next: (respuesta) => {
        this.registroExitoso = true;
        this.mensajeModal = '¡Registro exitoso! Redirigiendo al login...';
        this.mostrarModal = true;
        this.registroForm.reset();
        this.imagenSeleccionada = null; 
      },
      error: (error) => {
        console.error('Error del backend:', error);
        this.registroExitoso = false;
        this.mensajeModal = 'Hubo un error al registrarte. Verifica los datos ingresados.';
        this.mostrarModal = true;
      }
    });
  }

  manejarRespuestaModal(confirmado: boolean) {
    this.mostrarModal = false;
    // solo redirigo al login si el registro fue exitoso por backend
    if (this.registroExitoso) {
      this.router.navigate(['/login']);
    }
  }
}