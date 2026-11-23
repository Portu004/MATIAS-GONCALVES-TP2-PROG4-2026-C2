import { Component, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ConfirmModalComponent } from '../../components/confirm-modal/confirm-modal';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, ConfirmModalComponent],
  templateUrl: './login.html',
  styleUrls: ['./login.scss']
})
export class LoginComponent {
  loginForm: FormGroup;
  mostrarModal: boolean = false;
  mensajeModal: string = '';

  constructor(private fb: FormBuilder, private router: Router, private authService: AuthService,private cdr: ChangeDetectorRef) {
    this.loginForm = this.fb.group({
      identificador: ['', Validators.required],
      contrasena: ['', [
        Validators.required, 
        Validators.pattern(/^(?=.*[A-Z])(?=.*\d).{8,}$/)
      ]]
    });
  }

onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const credenciales = this.loginForm.value;

    this.authService.login(credenciales).subscribe({
      next: () => {
        this.router.navigate(['/publicaciones']);
      },
      error: (error) => {
        console.error('Error al iniciar sesión:', error);
        if (error.status === 403) {
          this.mensajeModal =
            error.error?.message ||
            'Tu cuenta ha sido deshabilitada. Contactá a un administrador.';
        } else if (error.status === 429) {
          this.mensajeModal =
            error.error?.message ||
            'Demasiados intentos. Por favor, esperá un minuto antes de volver a intentar.';
        } else {
          this.mensajeModal = 'Usuario o contraseña incorrectos.';
        }
        this.mostrarModal = true;
        this.cdr.detectChanges();
      },
    });
  }


  manejarRespuestaModal(confirmado: boolean) {
    this.mostrarModal = false; // cierro el modal sea cual sea la respuesta
  }
}