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

* **Sprint 2:** [Pendiente]
* **Sprint 3:** [Pendiente]
* **Sprint 4:** [Pendiente]
