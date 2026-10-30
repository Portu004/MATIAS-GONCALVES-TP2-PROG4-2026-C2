import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ConfirmModalComponent } from '../../components/confirm-modal/confirm-modal';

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

  constructor(private fb: FormBuilder, private router: Router) {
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
      // Marcamos todos los campos como tocados para que salten los textos rojos de Bootstrap
      this.loginForm.markAllAsTouched();
      this.mensajeModal = 'Por favor, completa correctamente los campos antes de ingresar.';
      this.mostrarModal = true;
      return;
    }

    // Acá irá la llamada al AuthService. Por ahora simulamos que todo está bien.
    console.log('Formulario válido:', this.loginForm.value);
  }

  manejarRespuestaModal(confirmado: boolean) {
    this.mostrarModal = false; // Cerramos el modal sea cual sea la respuesta
  }
}