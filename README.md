# Red Social - TP2 Programación IV
**Alumno:** Matías Gonçalves  
**Deploy Frontend:** https://matias-goncalves-tp-2-prog-4-2026-c.vercel.app/  
**Deploy Backend:** https://matias-goncalves-tp2-prog4-2026-c2.onrender.com  

---

## 🚀 Sprint 1: Completado

### 🏗️ Arquitectura y Deploy
- **Frontend:** Desarrollado en Angular y desplegado exitosamente en Vercel.
- **Backend:** API REST desarrollada con NestJS y desplegada en Render.
- **Base de Datos:** MongoDB alojado en MongoDB Atlas.
- **Almacenamiento de Archivos:** Integración con Cloudinary para el alojamiento seguro y permanente de imágenes en la nube.

### 🔐 Autenticación y Gestión de Usuarios (Auth Module)
- **Registro de Usuarios (POST):**
  - Formulario reactivo con validaciones estrictas (contraseñas seguras, coincidencia de claves).
  - Envío de datos mixtos (texto y archivos físicos) desde Angular utilizando `FormData`.
  - Procesamiento de la imagen en NestJS mediante Multer (`@UseInterceptors(FileInterceptor('file'))`).
  - Subida automática de la imagen de perfil a Cloudinary y persistencia de su URL definitiva en la base de datos.
  - Encriptación de contraseñas utilizando `bcrypt`.
  - Asignación automática del atributo `perfil` por defecto (`"usuario"`).
- **Inicio de Sesión (POST):**
  - Validación de credenciales comparando contraseñas encriptadas.
  - Devolución de los datos del usuario autenticado.

### 🎨 Interfaz y Experiencia de Usuario (UI/UX)
- Navegación fluida entre componentes (Registro, Login, Publicaciones, Mi Perfil).
- Ajuste de maquetación dinámica: las pantallas de autenticación utilizan el 100% del ancho (`width`) de la vista, ocultando la barra de navegación lateral (sidebar) y eliminando márgenes residuales para un diseño limpio y profesional.

---

## 🚀 Sprint 2: Completado — Feed Interactivo y Paginación
En este sprint se implementó el núcleo de interacción social de la plataforma, conectando el frontend en Angular con la API en NestJS y optimizando la experiencia de usuario (UX) mediante actualizaciones en estado real.

### 💻 Frontend
- **Feed de Publicaciones:** Listado dinámico con opciones de ordenamiento por fecha ("Más recientes") o por cantidad de likes ("Más populares").
- **Paginación Eficiente:** Implementación de botón "Cargar más" administrando los parámetros `limit` y `offset` para traer bloques de datos sin recargar la página.
- **Arquitectura Escalable:** Refactorización de las tarjetas de posteo hacia un componente independiente (`PublicacionCardComponent`) para maximizar la reutilización de código.
- **Optimistic UI (UX Avanzada):** Las acciones de dar/quitar "Me gusta" y "Eliminar publicación" se reflejan instantáneamente en la interfaz manipulando los arreglos locales. Esto evita recargas del muro, mantiene intacta la paginación, y se sincroniza silenciosamente en segundo plano con el servidor.
- **Mi Perfil:** Nueva vista que carga la imagen del usuario y filtra nativamente desde el backend sus últimas 3 publicaciones activas.

### ⚙️ Backend
- **Gestión de Publicaciones (GET/POST/DELETE):** Endpoints para la creación de posts (texto e imagen) y borrado mediante baja lógica (validando que solo el autor del posteo pueda eliminarlo).
- **Consultas Avanzadas:** Resolución de ordenamiento, paginación y filtrado por autor directamente en la base de datos usando Mongoose (`sort`, `skip`, `limit`, `populate`).
- **Integración Cloudinary:** Subida, recorte y optimización automática de las imágenes adjuntas a los posteos.
- **Sistema de Likes:** Endpoints dedicados (`POST` y `DELETE` en `/publicaciones/:id/like`) que controlan internamente el contador de interacciones y validan que un usuario solo pueda dar un único "me gusta" por publicación.

---

## 🚀 Sprint 3: Completado — JWT, Control de Sesión y Comentarios
En este sprint se incorporó autenticación segura basada en JSON Web Tokens (JWT), control de vencimiento y extensión de sesión en tiempo real, protección de rutas y la vista de detalle de publicaciones con sistema completo de comentarios.

### 💻 Frontend
- **Página de Publicación (Detalle):** Nueva vista (`/publicaciones/:id`) que muestra la publicación completa junto a sus interacciones y sección de comentarios.
- **Sistema de Comentarios:** Creación de comentarios, listado ordenado (más recientes primero), paginación incremental mediante botón "Cargar más" y edición en línea de comentarios propios con etiqueta visual de editado.
- **Autenticación con JWT y Pantalla de Carga:** Persistencia del token en `localStorage` y pantalla `/cargando` con spinner al iniciar la app, validando la sesión contra `POST /auth/autorizar` (si es válida redirige a `/publicaciones`; caso contrario, a `/login`).
- **Guards e Interceptor HTTP:** Protección de rutas mediante `CanActivateFn` (`authGuard` y `publicGuard`) e interceptor funcional que adjunta automáticamente `Authorization: Bearer <token>` en cada petición y redirige a `/login` ante respuestas `401 Unauthorized`.
- **Contador y Extensión de Sesión:** Temporizador sincronizado con el `exp` real del JWT (vencimiento de 15 minutos) visible en la barra lateral. A los 10 minutos transcurridos (5 minutos restantes) despliega un modal preguntando si desea extender la sesión (`POST /auth/refrescar`) o dejarla expirar.
- **Manejo de Errores y Testing:** Feedback visual mediante modales de confirmación/error y suite de pruebas unitarias con Vitest (39/39 tests en verde).

### ⚙️ Backend
- **Módulo de Autenticación (JWT):** Generación de tokens firmados con payload (`sub`, `correo`, `nombreUsuario`, `perfil`) y vencimiento de 15 minutos.
  - `POST /auth/autorizar`: Valida el token y devuelve los datos del usuario autenticado sin contraseña (o `401 Unauthorized` si es inválido/expirado).
  - `POST /auth/refrescar`: Valida el token vigente y emite un nuevo JWT con la misma payload y 15 minutos adicionales de vigencia.
- **Módulo Publicaciones — Comentarios (`ComentariosController`):**
  - `POST`: Agrega comentarios a una publicación tomando el autor desde el JWT y registrando la fecha de creación.
  - `PUT`: Permite al autor modificar el mensaje de su comentario, marcándolo automáticamente con `modificado: true`.
  - `GET`: Devuelve los comentarios de una publicación específica ordenados de más recientes a más antiguos con paginación (`limit`, `offset`, `total`, `hayMas`).
- **Seguridad y Testing:** Protección de endpoints con `JwtAuthGuard` (identificando al usuario desde `req.user.sub`), limitación de peticiones (`@nestjs/throttler`) en autenticación, validación de formato/tamaño en carga de imágenes y pruebas unitarias con Vitest cubriendo módulos de autenticación, usuarios, publicaciones y comentarios.

---

- **Sprint 4:** [Pendiente]