import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { UsuariosService } from '../../services/usuarios';
import { AuthService } from '../../services/auth';
import { RolUsuarioPipe } from '../../pipes/rol-usuario.pipe';
import { ImagenFallbackDirective } from '../../directives/imagen-fallback.directive';
import { AutoFocusDirective } from '../../directives/auto-focus.directive';

const SOLO_LETRAS_REGEX = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜçÇ\s]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
  const pass = group.get('contrasena')?.value;
  const repeat = group.get('repetirContrasena')?.value;
  return pass && repeat && pass !== repeat ? { passwordsMismatch: true } : null;
}

@Component({
  selector: 'app-dashboard-usuarios',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RolUsuarioPipe,
    ImagenFallbackDirective,
    AutoFocusDirective,
  ],
  templateUrl: './dashboard-usuarios.html',
  styleUrls: ['./dashboard-usuarios.scss'],
})
export class DashboardUsuariosComponent implements OnInit {
  private fb = inject(FormBuilder);
  private usuariosService = inject(UsuariosService);
  private authService = inject(AuthService);

  usuarios = signal<any[]>([]);
  cargando = signal(true);
  creando = signal(false);
  procesandoId = signal<string | null>(null);
  mensajeExito = signal('');
  mensajeError = signal('');
  mostrarFormulario = signal(false);

  archivoSeleccionado: File | null = null;
  usuarioActualId = '';

  form: FormGroup = this.fb.group(
    {
      nombre: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.pattern(SOLO_LETRAS_REGEX),
        ],
      ],
      apellido: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.pattern(SOLO_LETRAS_REGEX),
        ],
      ],
      correo: ['', [Validators.required, Validators.pattern(EMAIL_REGEX)]],
      nombreUsuario: ['', [Validators.required, Validators.minLength(3)]],
      contrasena: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.pattern(/^(?=.*[A-Z])(?=.*\d).+$/),
        ],
      ],
      repetirContrasena: ['', [Validators.required]],
      fechaNacimiento: ['', [Validators.required]],
      descripcionBreve: [
        '',
        [
          Validators.required,
          Validators.minLength(10),
          Validators.maxLength(200),
        ],
      ],
      perfil: ['usuario', [Validators.required]],
    },
    { validators: passwordsMatchValidator },
  );

  ngOnInit(): void {
    this.usuarioActualId = this.authService.usuarioActual()?._id || '';
    this.cargarUsuarios();
  }

  toggleFormulario(): void {
    const nuevoEstado = !this.mostrarFormulario();
    this.mostrarFormulario.set(nuevoEstado);
    if (!nuevoEstado) {
      this.resetearFormulario();
    }
  }

  private resetearFormulario(): void {
    this.form.reset({
      nombre: '',
      apellido: '',
      correo: '',
      nombreUsuario: '',
      contrasena: '',
      repetirContrasena: '',
      fechaNacimiento: '',
      descripcionBreve: '',
      perfil: 'usuario',
    });
    this.archivoSeleccionado = null;
  }

  campoInvalido(campo: string): boolean {
    const control = this.form.get(campo);
    return !!(control && control.invalid && (control.touched || control.dirty));
  }

  contrasenasNoCoinciden(): boolean {
    const repeat = this.form.get('repetirContrasena');
    return !!(
      this.form.hasError('passwordsMismatch') &&
      repeat &&
      (repeat.touched || repeat.dirty)
    );
  }

  cargarUsuarios(): void {
    this.cargando.set(true);
    this.usuariosService.listarUsuarios().subscribe({
      next: (data) => {
        this.usuarios.set(data);
        this.cargando.set(false);
      },
      error: (err) => {
        this.mensajeError.set(err?.error?.message || 'Error al cargar usuarios');
        this.cargando.set(false);
      },
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.archivoSeleccionado = input.files?.[0] || null;
  }

  crearUsuario(): void {
    this.mensajeError.set('');
    this.mensajeExito.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const formData = new FormData();
    Object.entries(this.form.value).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        formData.append(key, String(value));
      }
    });
    if (this.archivoSeleccionado) {
      formData.append('file', this.archivoSeleccionado);
    }

    this.creando.set(true);
    this.usuariosService.crearUsuario(formData).subscribe({
      next: (nuevoUsuario) => {
        this.usuarios.update((lista) => [nuevoUsuario, ...lista]);
        this.resetearFormulario();
        this.mostrarFormulario.set(false);
        this.mensajeExito.set(`Usuario @${nuevoUsuario.nombreUsuario} creado correctamente.`);
        this.creando.set(false);
      },
      error: (err) => {
        if (err?.status === 413) {
          this.mensajeError.set('La imagen supera el máximo de 5 MB.');
        } else {
          const msg = err?.error?.message;
          this.mensajeError.set(
            Array.isArray(msg) ? msg.join(' · ') : msg || 'No se pudo crear el usuario',
          );
        }
        this.creando.set(false);
      },
    });
  }

  deshabilitar(usuario: any): void {
    this.mensajeError.set('');
    this.mensajeExito.set('');
    this.procesandoId.set(usuario._id);

    this.usuariosService.deshabilitarUsuario(usuario._id).subscribe({
      next: (actualizado) => {
        this.usuarios.update((lista) =>
          lista.map((u) => (u._id === actualizado._id ? actualizado : u)),
        );
        this.mensajeExito.set(`Usuario @${usuario.nombreUsuario} deshabilitado.`);
        this.procesandoId.set(null);
      },
      error: (err) => {
        this.mensajeError.set(err?.error?.message || 'No se pudo deshabilitar el usuario');
        this.procesandoId.set(null);
      },
    });
  }

  rehabilitar(usuario: any): void {
    this.mensajeError.set('');
    this.mensajeExito.set('');
    this.procesandoId.set(usuario._id);

    this.usuariosService.rehabilitarUsuario(usuario._id).subscribe({
      next: (actualizado) => {
        this.usuarios.update((lista) =>
          lista.map((u) => (u._id === actualizado._id ? actualizado : u)),
        );
        this.mensajeExito.set(`Usuario @${usuario.nombreUsuario} rehabilitado.`);
        this.procesandoId.set(null);
      },
      error: (err) => {
        this.mensajeError.set(err?.error?.message || 'No se pudo rehabilitar el usuario');
        this.procesandoId.set(null);
      },
    });
  }
}