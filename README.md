# Red Social - TP2 Programación IV

**Alumno:** Matias Goncalves
**Deploy Frontend:** [Link pendiente]
**Deploy Backend:** [Link pendiente]

## Tecnologías Utilizadas
* Frontend: Angular 22
* Backend: NestJS
* Base de Datos: MongoDB Atlas

## Sprints
## 🚀 Sprint 1: Autenticación, Navegación y Maquetado Base

En este primer sprint se establecieron las bases de **Orbit**, configurando la arquitectura del proyecto, la conexión a la base de datos y la interfaz de usuario principal.

### ⚙️ Backend (NestJS & MongoDB)
* **Conexión a Base de Datos:** Integración exitosa con MongoDB Atlas utilizando Mongoose.
* **Autenticación (API REST):** Creación de `AuthController`, `AuthService` y `UsersService`.
* **Registro y Login:** Implementación de encriptación de contraseñas con `bcrypt` y validación de credenciales.
* **Manejo de Errores:** Control de excepciones (usuarios duplicados, contraseñas incorrectas, validaciones de DTOs).
* **Configuración de Servidor:** Habilitación de CORS y puertos dinámicos (`process.env.PORT`) para preparación de despliegue en Render.

### 💻 Frontend (Angular)
* **Formularios Reactivos:** Implementación de pantallas de Registro y Login con validaciones en tiempo real y reseteo de campos.
* **Conexión HTTP:** Configuración de `provideHttpClient` y manejo de respuestas del backend (éxitos y códigos de error HTTP 400, 401, 500) con modales de feedback al usuario.
* **Navegación Segura:** Redireccionamientos automáticos tras acciones exitosas (ej. de Registro a Login, y de Login al Feed).
* **Configuración de Despliegue:** Creación de archivo `vercel.json` con reglas de *rewrite* para soportar el enrutamiento de la SPA en Vercel.

### 🎨 UI/UX y Diseño (SCSS)
* **Identidad de Marca:** Definición del nombre "Orbit" y aplicación de paleta de colores tecnológica (`#1C2541`, `#4CC9F0`, `#ABC4FF`).
* **Favicons:** Generación e integración de paquete de íconos adaptativos multiplataforma (Web, iOS, Android).
* **Sidebar Interactiva:** Desarrollo de una barra de navegación lateral colapsable (estilo Instagram) utilizando *Material Symbols* y animaciones CSS fluidas. No visible en pantallas de autenticación.
* **Maquetado del Muro (Feed):** Estructura centralizada responsive con tarjeta de creación de publicaciones y tarjetas de posts individuales simuladas.
* **Maquetado de Mi Perfil:** Diseño con portada (banner degradado), foto de perfil superpuesta, biografía, estadísticas y sistema de pestañas de navegación.

### 🛠️ Flujo de Trabajo (Git)
* Uso de ramas independientes (`sprint-1`).
* Integración a la rama `main` mediante **Pull Request** para revisión y trazabilidad del código.

* **Sprint 2:** [Pendiente]
* **Sprint 3:** [Pendiente]
* **Sprint 4:** [Pendiente]
