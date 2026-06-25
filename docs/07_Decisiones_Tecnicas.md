# SIGED - Decisiones Técnicas v1.0

## 1. Objetivo

Registrar las decisiones técnicas adoptadas para el desarrollo del MVP de SIGED, con el fin de mantener coherencia entre negocio, arquitectura, desarrollo y evolución futura del sistema.

---

## 2. Decisiones Adoptadas

### 2.1 Framework principal: Next.js

Se utilizará Next.js con TypeScript para desarrollar la aplicación de forma integral, aprovechando el mismo ecosistema para frontend, backend y lógica de servidor.

Motivo:
- Reduce la complejidad de mantener dos proyectos separados.
- Facilita el desarrollo rápido del MVP.
- Integra bien con Prisma, autenticación y despliegues modernos.

### 2.2 Base de datos: PostgreSQL

Se utilizará PostgreSQL como motor relacional principal por su robustez, soporte transaccional y buena adaptación a aplicaciones de negocio con auditoría y trazabilidad.

### 2.3 ORM: Prisma

Se adoptará Prisma para gestionar el esquema, migraciones y acceso a datos de forma segura y mantenible.

Motivo:
- Mejora la productividad del equipo.
- Reduce errores en consultas SQL manuales.
- Facilita el versionado de la estructura de datos.

### 2.4 Autenticación: login con credenciales

El sistema contará con autenticación por usuario y contraseña, con control de acceso basado en roles.

Motivo:
- Coincide con el alcance inicial del proyecto.
- Permite implementar RBAC de manera sencilla.

### 2.5 Control de acceso: RBAC

Se implementará un modelo de control de acceso basado en roles y permisos.

Motivo:
- Evita que usuarios con menor privilegio accedan a información sensible.
- Alinea el sistema con las reglas de negocio del proyecto.

### 2.6 Eliminación de datos: soft delete

No se utilizará borrado físico para registros transaccionales ni sensibles.

Motivo:
- Preserva trazabilidad histórica.
- Permite auditoría y cumplimiento de procesos.

### 2.7 Auditoría: registro append-only

Toda acción relevante será registrada en una tabla de auditoría.

Motivo:
- Mantiene un historial completo.
- Soporta revisiones internas y trazabilidad operativa.

### 2.8 Gestión documental

Los documentos se almacenarán como archivos físicos o en almacenamiento externo, mientras que la base de datos guardará únicamente su metadata y relación con el caso.

Motivo:
- Evita sobrecargar la base de datos con contenido binario.
- Facilita la gestión de archivos por caso.

### 2.9 Diseño de interfaz

Se utilizará Tailwind CSS para el diseño visual, priorizando una interfaz simple y funcional para operaciones de seguridad.

Motivo:
- Permite desarrollar rápido.
- Mantiene el sistema ligero y adaptable.

---

## 3. Decisiones Postergadas

Las siguientes decisiones se dejarán para fases posteriores:

- Integración con sistemas judiciales externos.
- Aplicación móvil nativa.
- Inteligencia artificial.
- Reconocimiento facial o OCR automático.
- Almacenamiento en la nube avanzado para documentos.

---

## 4. Riesgos Técnicos Identificados

- Complejidad creciente si se incorporan reglas de negocio muy específicas sin modelarlas bien.
- Riesgo de exposición de información judicial si los permisos no se implementan correctamente.
- Necesidad de mantener una política clara de auditoría para no perder trazabilidad.

---

## 5. Conclusión

Las decisiones técnicas elegidas apuntan a un MVP confiable, seguro y suficientemente flexible para evolucionar en futuras iteraciones sin introducir una arquitectura innecesariamente compleja.
