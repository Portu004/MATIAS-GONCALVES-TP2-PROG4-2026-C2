# Red Social - TP2 Programación IV

### **Alumno:** Matias Goncalves
### **Deploy Frontend:** https://matias-goncalves-tp-2-prog-4-2026-c.vercel.app/
### **Deploy Backend:** https://matias-goncalves-tp2-prog4-2026-c2.onrender.com
### 🚀 Sprint 1 Completado

### 🏗️ Arquitectura y Deploy
* **Frontend:** Desarrollado en Angular y desplegado exitosamente en **Vercel**.
* **Backend:** API REST desarrollada con NestJS y desplegada en **Render**.
* **Base de Datos:** MongoDB alojado en **MongoDB Atlas**.
* **Almacenamiento de Archivos:** Integración con **Cloudinary** para el alojamiento seguro y permanente de imágenes en la nube.

### 🔐 Autenticación y Gestión de Usuarios (Auth Module)
* **Registro de Usuarios (POST):** 
  * Formulario reactivo con validaciones estrictas (contraseñas seguras, coincidencia de claves).
  * Envío de datos mixtos (texto y archivos físicos) desde Angular utilizando `FormData`.
  * Procesamiento de la imagen en NestJS mediante `Multer` (`@UseInterceptors(FileInterceptor('file'))`).
  * Subida automática de la imagen de perfil a Cloudinary y persistencia de su URL definitiva en la base de datos.
  * Encriptación de contraseñas utilizando `bcrypt`.
  * Asignación automática del atributo `perfil` por defecto ("usuario").
* **Inicio de Sesión (POST):** 
  * Validación de credenciales comparando contraseñas encriptadas.
  * Devolución de los datos del usuario autenticado.

### 🎨 Interfaz y Experiencia de Usuario (UI/UX)
* Navegación fluida entre componentes (Registro, Login, Publicaciones, Mi Perfil).
* Ajuste de maquetación dinámica: las pantallas de autenticación utilizan el 100% del ancho (width) de la vista, ocultando la barra de navegación lateral (sidebar) y eliminando márgenes residuales para un diseño limpio y profesional.

## 🚀 Sprint 2: Completado Feed Interactivo y Paginación

En este sprint se implementó el núcleo de interacción social de la plataforma, conectando el frontend en Angular con la API en NestJS y optimizando la experiencia de usuario (UX) mediante actualizaciones en estado real.

### 💻 Frontend 
* **Feed de Publicaciones:** Listado dinámico con opciones de ordenamiento por fecha ("Más recientes") o por cantidad de likes ("Más populares").
* **Paginación Eficiente:** Implementación de botón "Cargar más" administrando los parámetros `limit` y `offset` para traer bloques de datos sin recargar la página.
* **Arquitectura Escalable:** Refactorización de las tarjetas de posteo hacia un componente independiente (`PublicacionCardComponent`) para maximizar la reutilización de código.
* **Optimistic UI (UX Avanzada):** Las acciones de dar/quitar "Me gusta" y "Eliminar publicación" se reflejan instantáneamente en la interfaz manipulando los arreglos locales. Esto evita recargas del muro, mantiene intacta la paginación, y se sincroniza silenciosamente en segundo plano con el servidor.
* **Mi Perfil:** Nueva vista que carga la imagen del usuario y filtra nativamente desde el backend sus últimas 3 publicaciones activas.

### ⚙️ Backend 
* **Gestión de Publicaciones (GET/POST/DELETE):** Endpoints para la creación de posts (texto e imagen) y borrado mediante **baja lógica** (validando que solo el autor del posteo pueda eliminarlo).
* **Consultas Avanzadas:** Resolución de ordenamiento, paginación y filtrado por autor directamente en la base de datos usando Mongoose (`sort`, `skip`, `limit`, `populate`).
* **Integración Cloudinary:** Subida, recorte y optimización automática de las imágenes adjuntas a los posteos.
* **Sistema de Likes:** Endpoints dedicados (`POST` y `DELETE` en `/publicaciones/:id/like`) que controlan internamente el contador de interacciones y validan que un usuario solo pueda dar un único "me gusta" por publicación.
* **Sprint 3:** [Pendiente]
* **Sprint 4:** [Pendiente]
