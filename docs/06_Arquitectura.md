# SIGED - Arquitectura v1.0

## 1. Objetivo

Definir una arquitectura inicial simple, escalable y alineada con el MVP de SIGED, permitiendo desarrollar rápidamente funcionalidades clave como autenticación, gestión de sujetos, casos, documentos y medidas cautelares.

---

## 2. Principios de Arquitectura

- Simplicidad para el MVP.
- Separación clara entre frontend, lógica de negocio y base de datos.
- Seguridad por roles y permisos.
- Trazabilidad completa mediante auditoría.
- Preparación para crecimiento futuro.

---

## 3. Arquitectura propuesta

### Frontend

- Next.js 16 con TypeScript.
- App Router.
- Tailwind CSS para estilos.
- Vistas para autenticación, búsqueda de sujetos, gestión de casos, documentos y alertas.

### Backend

Para el MVP se recomienda mantener el backend dentro de la misma aplicación Next.js usando:

- Route Handlers para APIs REST internas.
- Server Actions para operaciones CRUD simples.
- Middleware para protección de rutas y validación de permisos.

Esto permite reducir complejidad y acelerar el desarrollo inicial.

### Base de Datos

- PostgreSQL como motor principal.
- Prisma como ORM.
- Migraciones versionadas para evolución del esquema.

### Autenticación

- Login con usuario y contraseña.
- Sesiones gestionadas con NextAuth.js o un mecanismo propio de sesión basado en cookies.
- Control de acceso por roles y permisos.

### Almacenamiento de Documentos

- Para el MVP, almacenamiento local o en un directorio privado del servidor.
- En una siguiente etapa, migración a almacenamiento en la nube como S3, Azure Blob Storage o similar.

---

## 4. Componentes del Sistema

### 4.1 Módulo de Autenticación

Responsable de:
- Inicio de sesión.
- Recuperación de sesión.
- Control de acceso.
- Restricción según rol.

### 4.2 Módulo de Gestión de Sujetos

Responsable de:
- Crear, consultar y actualizar sujetos.
- Buscar por documento, nombre o fecha de nacimiento.
- Mostrar ficha resumen de reincidencia y medidas cautelares.

### 4.3 Módulo de Casos

Responsable de:
- Crear y modificar casos.
- Asociar delitos y documentos.
- Registrar seguimiento jurídico.

### 4.4 Módulo de Documentos

Responsable de:
- Cargar archivos.
- Asociar documentos a casos.
- Mantener metadatos y trazabilidad.

### 4.5 Módulo de Medidas Cautelares

Responsable de:
- Registrar medidas cautelares.
- Validar vigencia.
- Generar alertas operativas.

### 4.6 Módulo de Auditoría

Responsable de:
- Registrar eventos críticos.
- Mantener historial inmutable para revisión.

---

## 5. Flujo de Funcionamiento General

1. El usuario inicia sesión.
2. El sistema valida credenciales y rol.
3. El usuario accede a una vista protegida.
4. La solicitud llega a un endpoint o server action.
5. El backend valida permisos y ejecuta la operación.
6. Se consulta o actualiza PostgreSQL mediante Prisma.
7. Se registran auditorías para las acciones relevantes.
8. Se devuelve la respuesta al usuario.

---

## 6. Seguridad

- Autenticación obligatoria para acceder al sistema.
- RBAC basado en roles y permisos.
- Protección de rutas según rol.
- No se permitirán borrados físicos de datos.
- Toda operación sensible queda registrada en auditoría.

---

## 7. Consideraciones de Escalabilidad

- La arquitectura actual es suficiente para un MVP.
- Se puede escalar separando el backend en un servicio independiente si crece la complejidad.
- Los documentos pueden moverse a almacenamiento externo sin cambiar la lógica de negocio.

---

## 8. Decisión de Arquitectura para el MVP

Se adoptará una solución monolítica modular dentro de Next.js, con PostgreSQL y Prisma, para reducir tiempos de desarrollo y mantener el proyecto simple y fácil de mantener en la etapa inicial.
