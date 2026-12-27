# SIGED — Plan de Trabajo y Bitácora

> **Este es el documento de continuidad del proyecto.**
> Al iniciar cualquier sesión, se lee este archivo primero. No se empieza desde cero.
>
> **Última actualización:** 2026-12-27
> **Fase actual:** Fase 1 — Modelo de datos y base de datos
> **Próxima tarea:** F1-T4 — Escribir `schema.prisma` (incluye `prisma.config.ts` en Prisma 7)
> **Estado:** Fase 0 cerrada. Fase 1 en curso: F1-T1 (modelo lógico), F1-T2 (ADR-005) y F1-T3 (PostgreSQL 19 local + Prisma 7.10.1 + `.env.example`) completadas. Build, typecheck, lint, CI y `npm audit` en verde.
> **Nota:** este es el ÚNICO documento de inicio. `docs/PROYECTO_RUTA.md` (histórico 2026-10-19) y `docs/avance diario.md` fueron unificados aquí el 2026-11-04 y eliminados para evitar confusión.

---

## 0. Estado de pausa

Este bloque se actualiza al terminar **cada** sesión. Es lo primero que debe leer una persona o una IA para retomar.

| Campo | Valor |
|---|---|
| Fecha de la última sesión | 2026-12-27 |
| Fase actual | Fase 1 — Modelo de datos y base de datos |
| Última tarea completada | F1-T3 — Instalar Prisma y PostgreSQL; crear `.env.example` |
| Tarea en curso | Ninguna |
| Próxima tarea | F1-T4 — Escribir `schema.prisma` (incluye `prisma.config.ts` en Prisma 7) |
| Build (`npm run build`) | ✅ Pasa |
| Typecheck (`npx tsc --noEmit`) | ✅ Sin errores |
| Lint (`npm run lint`) | ✅ Sin errores ni advertencias |
| Dependencias (`npm audit --omit=dev`) | ✅ 0 vulnerabilidades | `overrides` 3.x para `effect` y `mysql2` del CLI de Prisma 7 |
| Base de datos | ✅ PostgreSQL 19 local operativo | Base `siged` (UTF8, timezone UTC), roles `siged_app` y `siged_migrator`; sin `schema.prisma` ni migraciones (F1-T4/F1-T5). Servidor iniciado con `pg_ctl` (no es servicio de Windows) |
| Prisma | ✅ 7.10.1 instalado | `prisma`, `@prisma/client`, `@prisma/adapter-pg`, `pg`, `dotenv`; pendiente `prisma.config.ts` y `schema.prisma` (F1-T4) |
| Autenticación real | ❌ No existe | |
| Tests | ❌ No existen |
| CI | ✅ En verde | GitHub Actions ejecuta lint, typecheck y build |
| Modelo lógico | ✅ Definido | `docs/10_Modelo_Logico.md` (F1-T1; v1.1 con convenciones de F1-T2) |
| Convenciones de datos | ✅ ADR-005 | UUID v7 + `Auditoria` bigint identity, `timestamptz` UTC, soft delete con índices parciales, auditoría append-only con dos roles y trigger |
| Decisiones base | ✅ D-001, D-004, D-005 y D-006 resueltas | D-005 y D-006 actualizadas el 2026-12-21 (detenciones registradas; destinatario/protegido) |
| ADRs iniciales | ✅ 001 (stack), 002 (auth propuesto), 003 (empresa_id), 004 (documentos propuesto) y 005 (identificadores, timestamps, soft delete y auditoría) en `docs/adr/` |
| Documento de reglas | ✅ `docs/08_Reglas_Negocio_Unificadas.md` |
| Project charter | ✅ `docs/09_Project_Charter.md` |

**Regla:** no se avanza de fase mientras el build, el typecheck y el lint no estén en verde.

**Nota de seguridad:** Next.js actualizado a `16.4.6` (F0-T11) y dependencias transitivas corregidas. `npm audit` queda en 0 vulnerabilidades.

---

## 1. Protocolo para iniciar una sesión

### 1.1 Instrucción para la IA

Al comenzar una sesión nueva, sigue este orden:

1. Leer completo `docs/PLAN_DE_TRABAJO.md`.
2. Revisar el **Estado de pausa** y la **Fase actual**.
3. Ejecutar las verificaciones del proyecto:
   ```bash
   npm run build
   npm run lint
   npx tsc --noEmit
   ```
4. Comparar el resultado real con el estado documentado.
5. Elegir **una sola** tarea no completada de la fase actual, empezando por la primera.
6. Explicar antes de cambiar código:
   - qué se va a hacer,
   - por qué,
   - qué archivos se tocarán,
   - cómo se verificará.
7. Hacer cambios pequeños y enfocados.
8. Verificar de nuevo.
9. Actualizar este documento:
   - marcar la tarea como `[x]`,
   - actualizar el **Estado de pausa**,
   - agregar una entrada en la **Bitácora**,
   - dejar escrita la **Próxima tarea**.
10. No avanzar a otra fase sin cumplir el **Criterio de salida** de la fase actual.

### 1.2 Instrucción para el estudiante

Antes de pedir ayuda, revisa:

- ¿En qué fase estamos?
- ¿Cuál es la próxima tarea?
- ¿Qué error exacto aparece?
- ¿Qué intenté hacer?
- ¿Qué aprendí o qué no entiendo?

No necesitas saber programar todo. Sí necesitas poder explicar **qué problema estamos resolviendo** y **por qué** se toma cada decisión.

### 1.3 Al pausar una sesión

Actualiza el bloque **Estado de pausa** con:

- fecha,
- fase,
- tarea completada,
- tarea en curso,
- resultado de build/lint/typecheck,
- próxima tarea,
- bloqueos o decisiones pendientes.

Luego agrega una entrada breve en la bitácora.

### 1.4 Al retomar una sesión

Lee el estado de pausa, ejecuta las verificaciones y continúa desde la próxima tarea. No rehagas fases anteriores salvo que una verificación haya fallado.

---

## 2. Reglas de trabajo

1. **Una tarea a la vez.** Evitar cambios masivos.
2. **Primero hacer que funcione; después hacerlo bonito.**
3. **No avanzar con build roto.** Un proyecto que no compila no es un proyecto terminado.
4. **Cada regla de negocio importante debe tener un test.**
5. **La seguridad se valida en el servidor**, no solo escondiendo botones.
6. **No usar datos reales** sin acuerdo, anonimización y autorización.
7. **No agregar IA, OCR, reconocimiento facial ni integraciones judiciales** en el MVP.
8. **Cada decisión importante se registra** en un ADR o en este documento.
9. **Cada cambio se explica en lenguaje simple.** El objetivo es aprender, no solo entregar.
10. **Si hay una decisión pendiente que cambia el diseño, se pregunta antes de programar.**

---

## 3. Idea central y alcance

### 3.1 Qué es SIGED

> **SIGED centraliza el historial de eventos delictuales de una empresa retail para que el equipo de seguridad pueda identificar reincidencia y medidas cautelares vigentes en segundos, con permisos por rol y trazabilidad completa.**

### 3.2 Pregunta central que debe responder el sistema

> “¿Quién es esta persona, qué historial tiene en la empresa, tiene una medida cautelar vigente y es reincidente?”

Todo el MVP gira alrededor de esa pregunta.

### 3.3 Usuarios

- Guardia.
- Supervisor.
- Encargado de Seguridad.
- Subgerente.
- Gerente.

### 3.4 Alcance del MVP

| Prioridad | Funcionalidad |
|---|---|
| **Imprescindible** | Login real, sesión, RBAC, empresa/sucursal, sujeto, caso, búsqueda, ficha resumen, reincidencia, medida cautelar, alerta, auditoría, soft delete, tests, CI |
| **Deseable** | Carga de documentos, reportes, administración de usuarios, vista de auditoría, recuperación de contraseña |
| **Fuera del MVP** | Guardias de empresas externas, multiempresa tipo SaaS, integración judicial, OCR, IA, reconocimiento facial, app móvil, analítica avanzada |

### 3.5 Criterio de recorte

Si el tiempo no alcanza:

1. Se recortan reportes y documentos.
2. Se mantienen autenticación, permisos, auditoría y la ficha del sujeto.
3. Nunca se recorta la seguridad para “llegar más rápido”.

---

## 4. Estado actual del proyecto

### 4.1 Evidencia técnica

| Verificación | Resultado | Detalle |
|---|---|---|
| `npm run build` | ✅ Pasa | Compila y genera las rutas `/`, `/login` y `/dashboard` |
| `npx tsc --noEmit` | ✅ Sin errores | Layout corregido y evento del login tipado |
| `npm run lint` | ✅ Sin errores ni advertencias | Código muerto eliminado |
| `npm audit --omit=dev` | ✅ 0 vulnerabilidades | Next.js `16.4.6` y dependencias transitivas actualizadas |
| CI | ✅ En verde | `.github/workflows/ci.yml`: `npm ci`, lint, typecheck y build |
| Modelo lógico | ✅ Definido | `docs/10_Modelo_Logico.md` (F1-T1) |
| Convenciones de datos | ✅ ADR-005 | `docs/adr/005-identificadores-timestamps-soft-delete-auditoria.md` (F1-T2) |
| Tests | ❌ No existen | No hay framework ni scripts |
| Base de datos | ✅ PostgreSQL 19 local | Base `siged` con roles `siged_app` y `siged_migrator`; Prisma 7.10.1 instalado; sin `schema.prisma` ni migraciones todavía (F1-T4/F1-T5) |
| Autenticación | ❌ No existe | Login solo hace `preventDefault` |
| Protección de rutas | ❌ No existe | Sin middleware ni verificación server-side |

### 4.2 Archivos vacíos o incompletos

- `app/dashboard/layout.tsx` — corregido con un layout mínimo válido.
- `components/Button.tsx` — vacío.
- `components/DashboardLayout.tsx` — vacío.
- `components/Footer.tsx` — vacío.
- `components/Header.tsx` — vacío.
- `components/Sidebar.tsx` — vacío.
- `constants/menu.ts` — vacío.

### 4.3 Deuda conocida

- Documentos de negocio con contradicciones de roles, medidas y reincidencia.
- Modelo de datos lógico definido; `schema.prisma` pendiente (F1-T4).
- Historial de Git con mensajes poco descriptivos.
- Sin `.nvmrc` ni Prettier; `.env.example` creado en F1-T3.
- Sin tests.

---

## 5. Decisiones de diseño

Estas decisiones bloquean fases. Las resueltas están documentadas en `docs/08_Reglas_Negocio_Unificadas.md`.

| ID | Decisión | Estado | Decisión vigente | Bloquea |
|---|---|---|---|---|
| D-001 | ¿Una empresa o SaaS multiempresa? | ✅ Resuelta | Una empresa con sucursales; `empresa_id` desde el inicio para futura multiempresa | Fase 1 |
| D-002 | ¿Autenticación con librería o propia? | ⬜ Pendiente | Evaluar Auth.js; si se hace propia, usar cookies seguras y Argon2id | Fase 2 |
| D-003 | ¿Dónde se guardan los documentos? | ⬜ Pendiente | Object storage si se despliega en Vercel; local solo en Docker/VPS | Fase 6 |
| D-004 | Matriz de roles definitiva | ✅ Resuelta | Permisos atómicos + alcance por sucursal/empresa; Supervisor de tienda ve datos de la causa, Guardia no; supervisor externo y guardias externos fuera del MVP; ver documento 08 | Fase 2 |
| D-005 | Definición de reincidencia | ✅ Resuelta (actualizada 2026-12-21) | 3+ detenciones registradas por empresa, sin límite de tiempo; `casos válidos` solo informativo, calculado dinámicamente | Fase 3 |
| D-006 | Destinatario y protegido de medidas | ✅ Resuelta (actualizada 2026-12-21) | Destinatario = siempre el sujeto; protegido = persona, sucursal o cadena, exactamente uno; categoría `PROTECCION` / `CAUTELAR`; oficio + RUC o RIT | Fase 1 y 5 |
| D-007 | ¿Dónde se despliega? | ⬜ Pendiente | Demo en Vercel + PostgreSQL administrado; piloto privado según TI del retail | Fase 8 |
| D-008 | ¿Documentos en el MVP? | ⬜ Pendiente | Metadata y carga opcional; si el tiempo aprieta, se posterga | Fase 6 |
| D-009 | Uso de datos reales | ⬜ Pendiente | Sintéticos primero; reales solo con acuerdo y revisión legal | Fase 9 |

**Formato de una decisión:** contexto → opciones → decisión → consecuencias. Guardar en `docs/adr/`.

---

## 6. Fases de trabajo

La ruta crítica es:

```text
Fase 0 → Fase 1 → Fase 2 → Fase 3 → Fase 4 → Fase 5 → Fase 8 → Fase 9
```

Las fases 6 y 7 son importantes, pero se pueden recortar si el plazo aprieta.

---

### Fase 0 — Orden y línea base

**Objetivo:** dejar el proyecto compilando, documentado y con una base mínima de calidad.

**Por qué:** sin esto, cualquier avance posterior se construye sobre arena.

**Tareas:**

- [x] **F0-T0** — Crear `docs/PLAN_DE_TRABAJO.md` y marcar `PROYECTO_RUTA.md` como histórico.
- [x] **F0-T1** — Reparar `app/Dashboard/layout.tsx`: se creó un layout mínimo válido que devuelve `children`.
- [x] **F0-T2** — Tipar el evento del formulario de login con `FormEvent<HTMLFormElement>`.
- [x] **F0-T3** — Eliminar el código muerto de `app/page.tsx`, quitar `"use client"` y corregir `active:scale-95`.
- [x] **F0-T4** — Corregir metadata: `title: "SIGED"`, `lang="es-CL"`, descripción real.
- [x] **F0-T5** — Actualizar `README.md`, nombre del paquete a `siged` y `engines.node >=20.9.0`.
- [x] **F0-T6** — Resolver D-001, D-004, D-005 y D-006 en `docs/08_Reglas_Negocio_Unificadas.md`.
- [x] **F0-T7** — Escribir un project charter de una página: problema, usuarios, alcance, fuera de alcance, métricas.
- [x] **F0-T8** — Crear ADRs iniciales: stack, autenticación, multi-tenancy y almacenamiento.
- [x] **F0-T9** — Crear CI mínima: instalar, lint, typecheck y build (`.github/workflows/ci.yml`, Node 22).
- [x] **F0-T10** — Revisar convenciones: ruta `/dashboard` en minúscula, `LoginPage`, identificador `contrasena` y README actualizado.
- [x] **F0-T11** — Actualizar Next.js `16.2.4 → 16.4.6`, `eslint-config-next` y transitivas; `npm audit` en 0.

**Entregable:** proyecto que compila y documentación mínima de decisiones.

**Criterio de salida:**

- `npm run build` en verde.
- `npx tsc --noEmit` en verde.
- `npm run lint` sin errores.
- CI ejecutándose en GitHub.
- Decisiones D-001, D-004, D-005 y D-006 documentadas.
- `npm audit --omit=dev` revisado; toda vulnerabilidad crítica tiene actualización o mitigación documentada.

**Conceptos que debes poder explicar:**

- Diferencia entre error de compilación, error de tipos y advertencia de lint.
- Por qué un `layout.tsx` vacío rompe Next.js.
- Qué es un ADR y para qué sirve.
- Qué es CI y por qué se ejecuta antes de mergear.

**Tiempo estimado:** 2 a 4 días.

---

### Fase 1 — Modelo de datos y base de datos

**Objetivo:** convertir el modelo conceptual en una base PostgreSQL real, reproducible y probada.

**Por qué:** el corazón de SIGED son las relaciones entre sujetos, casos, medidas y auditoría. Si el modelo está mal, la UI se rehace.

**Tareas:**

- [x] **F1-T1** — Definir entidades, relaciones, cardinalidades y restricciones → `docs/10_Modelo_Logico.md` (reglas 08 y doc 04 sincronizados).
- [x] **F1-T2** — Decidir IDs, timestamps, soft delete y auditoría → `docs/adr/005-identificadores-timestamps-soft-delete-auditoria.md`.
- [x] **F1-T3** — Instalar Prisma y PostgreSQL; crear `.env.example`.
- [ ] **F1-T4** — Escribir `schema.prisma` (incluye `prisma.config.ts` en Prisma 7).
- [ ] **F1-T5** — Crear la primera migración.
- [ ] **F1-T6** — Crear seed: empresa, sucursal, roles, permisos y usuarios de prueba.
- [ ] **F1-T7** — Crear ERD y diccionario de datos.
- [ ] **F1-T8** — Probar restricciones: unicidad, claves foráneas, soft delete y aislamiento por empresa.
- [ ] **F1-T9** — Crear el cliente Prisma reutilizable para la aplicación.

**Entregable:** base de datos reproducible desde cero con un comando.

**Criterio de salida:**

- `prisma migrate dev` funciona desde una base vacía.
- El seed crea datos de prueba.
- Los tests de restricciones pasan.
- El ERD coincide con el esquema.

**Conceptos que debes poder explicar:**

- Qué es una tabla, una clave primaria y una clave foránea.
- Qué es una migración y por qué no se edita la base a mano.
- Qué es un seed.
- Qué es soft delete y por qué no se borra físicamente.
- Qué es un índice y para qué sirve.
- Qué significa aislamiento por empresa.

**Tiempo estimado:** 1 a 2 semanas.

---

### Fase 2 — Autenticación y RBAC

**Objetivo:** que cada usuario entre con credenciales reales y vea solo lo que su rol permite.

**Por qué:** sin autenticación no hay sistema seguro; sin RBAC no se cumple la regla más importante del negocio.

**Tareas:**

- [ ] **F2-T1** — Cerrar D-002 con un ADR.
- [ ] **F2-T2** — Modelar usuarios, roles, permisos y relación rol-permiso.
- [ ] **F2-T3** — Implementar login, logout y sesión.
- [ ] **F2-T4** — Implementar hash de contraseñas con Argon2id.
- [ ] **F2-T5** — Crear helper de autorización server-side.
- [ ] **F2-T6** — Proteger rutas y Server Actions.
- [ ] **F2-T7** — Implementar layout del dashboard: Header, Sidebar, Footer y menú según permisos.
- [ ] **F2-T8** — Probar: login correcto, login incorrecto, sesión expirada, acceso denegado y acceso entre empresas.
- [ ] **F2-T9** — Registrar en auditoría los eventos de autenticación relevantes.

**Entregable:** login real y dashboard protegido.

**Criterio de salida:**

- Un guardia y un gerente ven opciones distintas.
- Un usuario no puede acceder a una ruta prohibida escribiendo la URL.
- Un usuario de empresa A no puede ver datos de empresa B.
- Los tests de autorización pasan.

**Conceptos que debes poder explicar:**

- Qué es una sesión y qué guarda una cookie.
- Por qué no se guarda la contraseña en texto plano.
- Qué es un hash y por qué Argon2id.
- Qué es RBAC.
- Por qué el middleware no basta como única protección.
- Qué es un IDOR y cómo se previene.

**Tiempo estimado:** 1 a 2 semanas.

---

### Fase 3 — Sujetos y búsqueda

**Objetivo:** construir la primera rebanada vertical completa y responder la pregunta central.

**Por qué:** es el corazón del producto. Si esto funciona, el resto se puede replicar.

**Tareas:**

- [ ] **F3-T1** — Buscar sujeto por documento, nombre o fecha de nacimiento.
- [ ] **F3-T2** — Mostrar ficha resumen: edad, casos, último caso, última sucursal, reincidencia y medida vigente.
- [ ] **F3-T3** — Crear sujeto con identificación provisional.
- [ ] **F3-T4** — Detectar duplicados por documento, nombre y fecha de nacimiento.
- [ ] **F3-T5** — Calcular reincidencia según D-005.
- [ ] **F3-T6** — Registrar auditoría de creación y modificación.
- [ ] **F3-T7** — Probar búsqueda, duplicados, reincidencia y permisos.

**Entregable:** demo de 5 minutos que responde la pregunta central.

**Criterio de salida:**

- Se puede buscar un sujeto y ver su resumen en menos de 10 segundos.
- Se advierte un posible duplicado antes de crear.
- La reincidencia se calcula correctamente.
- La creación queda auditada.
- Un guardia no ve campos judiciales sensibles.

**Conceptos que debes poder explicar:**

- Qué es un caso de uso.
- Qué es validación de entrada.
- Qué es una consulta con filtros y por qué importa el índice.
- Qué es un dato derivado y por qué no siempre se almacena.
- Qué es auditoría.

**Tiempo estimado:** 1 a 2 semanas.

---

### Fase 4 — Casos y participantes

**Objetivo:** registrar casos con múltiples personas involucradas y delitos asociados.

**Por qué:** un caso no siempre tiene un solo sujeto. Puede haber autor, cómplice, víctima, trabajador afectado o testigo.

**Tareas:**

- [ ] **F4-T1** — Modelar `Caso`, `CasoSujeto` y rol de participación.
- [ ] **F4-T2** — Crear y editar casos.
- [ ] **F4-T3** — Asociar delitos mediante catálogo.
- [ ] **F4-T4** — Definir estados del caso y transiciones permitidas.
- [ ] **F4-T5** — Registrar auditoría de cambios.
- [ ] **F4-T6** — Probar creación, edición, estados y permisos.

**Entregable:** historial de casos por sujeto.

**Criterio de salida:**

- Un caso puede tener varios participantes.
- Solo los roles autorizados modifican casos.
- Cada cambio queda auditado.
- Los estados inválidos se rechazan.

**Conceptos que debes poder explicar:**

- Qué es una tabla intermedia y por qué existe.
- Qué es integridad referencial.
- Qué es una transacción.
- Qué es una máquina de estados.

**Tiempo estimado:** 1 a 2 semanas.

---

### Fase 5 — Medidas cautelares y alertas

**Objetivo:** gestionar medidas con vigencia y generar alertas operativas.

**Por qué:** es uno de los mayores valores del sistema y una de las reglas más delicadas.

**Tareas:**

- [ ] **F5-T1** — Modelar medida, alcance y vigencia.
- [ ] **F5-T2** — Registrar medida cautelar.
- [ ] **F5-T3** — Calcular vigencia híbrida: fecha de término + estado.
- [ ] **F5-T4** — Generar alerta operativa.
- [ ] **F5-T5** — Restringir campos judiciales según rol.
- [ ] **F5-T6** — Probar vencimiento, vigencia, alerta y acceso denegado.

**Entregable:** alerta visible para el usuario autorizado.

**Criterio de salida:**

- Una medida vencida no aparece como vigente.
- Una medida vigente genera alerta.
- Un guardia ve la alerta, pero no RUC/RIT.
- El cambio de estado queda auditado.

**Conceptos que debes poder explicar:**

- Qué es vigencia y por qué no basta una fecha.
- Qué es un dato sensible.
- Qué es redacción de campos.
- Qué es una alerta derivada y cuándo conviene persistirla.

**Tiempo estimado:** 1 a 2 semanas.

---

### Fase 6 — Documentos y seguimiento jurídico *(opcional según plazo)*

**Objetivo:** asociar documentos privados y registrar seguimiento jurídico.

**Por qué:** completa el valor operativo, pero puede postergarse si el tiempo aprieta.

**Tareas:**

- [ ] **F6-T1** — Cerrar D-003 con un ADR.
- [ ] **F6-T2** — Modelar metadata de documentos.
- [ ] **F6-T3** — Implementar carga y descarga privada.
- [ ] **F6-T4** — Validar permisos y URLs firmadas.
- [ ] **F6-T5** — Implementar seguimiento jurídico.
- [ ] **F6-T6** — Probar acceso, descarga y restricciones.

**Entregable:** documentos asociados a casos con acceso controlado.

**Criterio de salida:**

- Un archivo no es público.
- Solo quien tiene permiso puede descargarlo.
- La descarga queda auditada.
- El seguimiento jurídico solo lo gestiona el rol autorizado.

**Conceptos que debes poder explicar:**

- Por qué no se guardan archivos binarios en la base de datos.
- Qué es un storage privado.
- Qué es una URL firmada.
- Qué es un acuerdo de tratamiento de datos.

**Tiempo estimado:** 1 a 2 semanas.

---

### Fase 7 — Auditoría, reportes y administración *(opcional según plazo)*

**Objetivo:** dar visibilidad y control administrativo.

**Tareas:**

- [ ] **F7-T1** — Vista de auditoría con filtros.
- [ ] **F7-T2** — Reportes básicos por sucursal y sujeto.
- [ ] **F7-T3** — Administración de usuarios.
- [ ] **F7-T4** — Desactivación lógica de usuarios.
- [ ] **F7-T5** — Pruebas de permisos y trazabilidad.

**Entregable:** módulo de administración y auditoría.

**Criterio de salida:**

- Se puede responder quién, cuándo y qué cambió.
- Un usuario no puede modificarse a sí mismo sus permisos.
- Los reportes respetan el aislamiento por empresa.

**Tiempo estimado:** 1 semana.

---

### Fase 8 — Calidad, seguridad y despliegue

**Objetivo:** preparar el sistema para una demo seria o un piloto.

**Tareas:**

- [ ] **F8-T1** — Tests unitarios de reglas de dominio.
- [ ] **F8-T2** — Tests de integración con PostgreSQL.
- [ ] **F8-T3** — Tests E2E de los flujos críticos.
- [ ] **F8-T4** — Revisión de seguridad: IDOR, permisos, secretos, logs.
- [ ] **F8-T5** — CI/CD completo.
- [ ] **F8-T6** — Ambiente de staging.
- [ ] **F8-T7** — Backups y prueba de restauración.
- [ ] **F8-T8** — Logs estructurados y manejo de errores.
- [ ] **F8-T9** — Prueba de rendimiento básica.

**Entregable:** sistema desplegado y verificable.

**Criterio de salida:**

- Pipeline en verde.
- Tests críticos pasan.
- No hay secretos en el repositorio.
- Existe un entorno de demo.
- Se puede restaurar un backup.

**Conceptos que debes poder explicar:**

- Pirámide de tests.
- Qué es un test de integración.
- Qué es un test E2E.
- Qué es un pipeline.
- Qué es un backup y por qué hay que probar la restauración.

**Tiempo estimado:** 1 a 2 semanas.

---

### Fase 9 — Piloto, evaluación y presentación

**Objetivo:** demostrar valor con evidencia, no solo con opiniones.

**Tareas:**

- [ ] **F9-T1** — Crear dataset sintético realista.
- [ ] **F9-T2** — Diseñar guion de validación con usuarios.
- [ ] **F9-T3** — Medir tiempo de búsqueda, duplicados, alertas y usabilidad.
- [ ] **F9-T4** — Redactar documento de título o informe de práctica.
- [ ] **F9-T5** — Grabar video demo y escribir manual de usuario.
- [ ] **F9-T6** — Preparar presentación.
- [ ] **F9-T7** — Gestionar acuerdo de piloto y revisión legal.

**Entregable:** demo, métricas y documento final.

**Criterio de salida:**

- La demo cuenta una historia completa.
- Hay métricas antes/después.
- Las limitaciones están reconocidas.
- El trabajo futuro está claro.

**Conceptos que debes poder explicar:**

- Diferencia entre demostración y evaluación.
- Qué es una métrica de usabilidad.
- Qué es un sesgo y cómo evitarlo.
- Qué es un acuerdo de confidencialidad.

**Tiempo estimado:** 1 a 2 semanas.

---

## 7. Próximas 10 tareas en orden

1. **F1-T4** — Escribir `schema.prisma` (incluye `prisma.config.ts` en Prisma 7).
2. **F1-T5** — Crear la primera migración.
3. **F1-T6** — Crear seed: empresa, sucursal, roles, permisos y usuarios de prueba.
4. **F1-T7** — Crear ERD y diccionario de datos.
5. **F1-T8** — Probar restricciones: unicidad, claves foráneas, soft delete y aislamiento por empresa.
6. **F1-T9** — Crear el cliente Prisma reutilizable para la aplicación.
7. **F2-T1** — Cerrar D-002 con un ADR (autenticación).
8. **F2-T2** — Modelar usuarios, roles, permisos y relación rol-permiso.
9. **F2-T3** — Implementar login, logout y sesión.
10. **F2-T4** — Implementar hash de contraseñas con Argon2id.

---

## 8. Definition of Done

Una tarea se considera terminada solo si cumple:

- [ ] El cambio está implementado y es comprensible.
- [ ] `npm run build` pasa.
- [ ] `npm run lint` no tiene errores.
- [ ] `npx tsc --noEmit` pasa.
- [ ] Los tests nuevos pasan.
- [ ] Se probó manualmente el flujo afectado.
- [ ] No se agregaron secretos ni datos reales.
- [ ] Los permisos se validan en el servidor.
- [ ] La acción relevante queda auditada.
- [ ] La documentación o el estado de pausa se actualizaron.
- [ ] El commit tiene un mensaje descriptivo.

---

## 9. Convenciones

### 9.1 Nombres

- Rutas en minúscula: `/dashboard`, no `/Dashboard`.
- Componentes en PascalCase: `LoginForm`, `SubjectCard`.
- Dominio en español sin tildes ni `ñ` en identificadores: `Sujeto`, `MedidaCautelar`, `contrasena`.
- Textos visibles en español correcto.
- Un archivo, una responsabilidad.

### 9.2 Commits

Formato sugerido:

```text
feat: agregar búsqueda de sujetos
fix: corregir layout vacío del dashboard
docs: crear plan de trabajo
test: cubrir cálculo de reincidencia
refactor: separar servicio de casos
chore: configurar CI
```

### 9.3 Ramas

Para un proyecto individual:

```text
main        -> siempre estable
feat/...    -> nueva funcionalidad
fix/...     -> corrección
docs/...    -> documentación
```

### 9.4 Código

- Server Components por defecto.
- `"use client"` solo cuando haya interacción real.
- Validación con Zod en el límite del servidor.
- Errores tipados y mensajes claros.
- No mostrar detalles internos al usuario.
- No registrar datos personales en logs.

---

## 10. Comandos útiles

```bash
# Desarrollo
npm run dev

# Verificaciones
npm run build
npm run lint
npx tsc --noEmit

# Git
git status
git diff
git log --oneline -10

# PostgreSQL local (Scoop, Windows)
pg_ctl -D "$env:USERPROFILE\scoop\persist\postgresql\data" start
pg_ctl -D "$env:USERPROFILE\scoop\persist\postgresql\data" status
pg_ctl -D "$env:USERPROFILE\scoop\persist\postgresql\data" stop

# Prisma (instalado en F1-T3; comandos operativos al crear schema.prisma y prisma.config.ts en F1-T4)
npx prisma --version
npx prisma migrate dev
npx prisma generate
npx prisma studio
npx prisma db seed
```

---

## 11. Glosario mínimo

| Término | Significado simple |
|---|---|
| **Dominio** | Las reglas y conceptos del negocio, no la tecnología |
| **Caso de uso** | Una acción completa del sistema, por ejemplo “buscar sujeto” |
| **Migración** | Un cambio versionado en la estructura de la base de datos |
| **Seed** | Datos iniciales de prueba |
| **Constraint** | Regla que la base de datos obliga a cumplir |
| **Índice** | Estructura que acelera búsquedas |
| **Soft delete** | Marcar como eliminado sin borrar físicamente |
| **RBAC** | Control de acceso basado en roles |
| **Tenant** | Empresa u organización dueña de los datos |
| **Auditoría** | Registro de quién hizo qué y cuándo |
| **ADR** | Documento que registra una decisión técnica |
| **CI** | Verificación automática en cada cambio |
| **E2E** | Prueba que simula un usuario real de principio a fin |
| **IDOR** | Vulnerabilidad por acceder a datos ajenos cambiando un ID |

---

## 12. Riesgos del proyecto

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Datos personales o judiciales expuestos | Muy alto | RBAC, aislamiento por empresa, auditoría, revisión legal |
| Alcance demasiado amplio | Alto | MVP cerrado y recorte explícito |
| Dependencia de un retail | Alto | Caso simulado y validación con expertos |
| Modelo de datos incompleto | Alto | Fase 1 antes de la UI |
| Build roto | Medio | CI obligatoria |
| Archivos locales en serverless | Medio | Object storage |
| Falta de tests de permisos | Alto | Tests de autorización e IDOR |
| Historial Git pobre | Medio | Commits pequeños y descriptivos |

---

## 13. Bitácora de sesiones

> Agregar una entrada por sesión. No borrar las anteriores.

### 2026-10-30 — Análisis inicial y creación del plan

- Se revisó la estructura completa del proyecto, la documentación y el código.
- Se ejecutaron `npm run build`, `npm run lint` y `npx tsc --noEmit`.
- Resultado: build roto por `app/Dashboard/layout.tsx` vacío; typecheck con 2 errores; lint con 1 advertencia.
- Se identificaron contradicciones en roles, medidas cautelares y reincidencia.
- Se definió la ruta de fases 0 a 9.
- Se creó este documento como fuente de verdad para retomar el trabajo.
- No se modificó el código de la aplicación.
- Próxima tarea: **F0-T1 — Reparar el build**.

### 2026-10-30 — Fase 0: línea base técnica

- Se reparó `app/Dashboard/layout.tsx` con un layout mínimo válido que devuelve `children`.
- Se tipó el evento del formulario de login con `FormEvent<HTMLFormElement>`.
- Se eliminó `"use client"` y la función muerta `ingresar` de la landing; se corrigió `active:scale-95`.
- Se actualizó la metadata a `SIGED`, `es-CL` y una descripción real.
- Se actualizó el README, el nombre del paquete a `siged` y `engines.node >=20.9.0`.
- Verificación final: build ✅, typecheck ✅, lint ✅.
- `npm audit --omit=dev` reporta 6 vulnerabilidades: 1 crítica, 4 altas y 1 moderada. No se actualizó automáticamente; queda F0-T11.
- Próxima tarea: **F0-T6 — Resolver D-001, D-004, D-005 y D-006**.

### 2026-10-30 — Fase 0: reglas de negocio unificadas

- Se confirmaron las decisiones D-001, D-004, D-005 y D-006.
- Se creó `docs/08_Reglas_Negocio_Unificadas.md` como fuente de verdad.
- Se definió una sola empresa con sucursales y `empresa_id` desde el inicio.
- Se unificó la matriz de roles y permisos.
- Se definió reincidencia como 3+ casos `CONFIRMADO` o `CERRADO`.
- Se definió que una medida cautelar apunta a una persona o a una sucursal, con un solo destinatario por medida.
- Se marcaron los documentos 03, 04 y 05 con notas hacia el documento vigente.
- Próxima tarea: **F0-T7 — Escribir el project charter**.

### 2026-10-31 — Fase 0: project charter

- Se ejecutaron `npm run build`, `npm run lint` y `npx tsc --noEmit`: todo en verde, coincide con lo documentado.
- Se creó `docs/09_Project_Charter.md` (una página): problema, usuarios, objetivo, alcance MVP, fuera de alcance, métricas, supuestos y criterio de recorte.
- Contenido alineado con `01_Vision_Proyecto.md` y `08_Reglas_Negocio_Unificadas.md` (D-001, D-004, D-005, D-006).
- No se tocó código de la aplicación.
- Próxima tarea: **F0-T8 — Crear ADRs iniciales**.

### 2026-11-04 — Fase 0: ADRs iniciales (F0-T8)

- Verificaciones previas: `npm run build` ✅, `npm run lint` ✅, `npx tsc --noEmit` ✅ (exit 0). Coincide con estado documentado.
- Se creó `docs/adr/` con índice + 4 ADRs en formato contexto → opciones → decisión → consecuencias:
  - `001-stack-monolito.md` (Aceptado): monolito Next.js 16.2.4 + PG + Prisma.
  - `002-autenticacion.md` (Propuesto): propia con Argon2id + cookies httpOnly, se cierra en F2-T1; alternativa Auth.js evaluada.
  - `003-multitenancy-empresa.md` (Aceptado): formaliza D-001, `empresa_id` desde el inicio.
  - `004-almacenamiento-documentos.md` (Propuesto): metadata en BD + storage privado, se cierra en F6-T1.
- No se tocó código de `app/`; solo docs. Sin riesgo de romper build.
- Próxima tarea: **F0-T9 — Crear CI mínima**.

### 2026-12-01 — Fase 0: CI mínima (F0-T9) y reanudación

- Sesión retomada después de varias semanas. Se revisó completo el plan y se ejecutaron las verificaciones.
- Verificación previa: `npm run build` ✅, `npm run lint` ✅, `npx tsc --noEmit` ✅. Coincide con lo documentado.
- `npm audit --omit=dev`: 6 vulnerabilidades (1 crítica, 4 altas, 1 moderada). La actualización sugerida por npm ahora es Next.js `16.4.6` (el plan decía `16.4.3`). Sigue como F0-T11.
- Se creó `.github/workflows/ci.yml`: en cada push a `main` y en cada pull request ejecuta `npm ci`, `npm run lint`, `npx tsc --noEmit` y `npm run build` con Node 22, con cancelación de runs anteriores.
- Verificación posterior: lint ✅, typecheck ✅, build ✅ (mismas 4 rutas).
- Push a `main` (`517e19f..dc30321`) y primer run de CI en GitHub: ✅ success (run `46768625200`, 2026-12-01). Con esto se cumple el criterio "CI ejecutándose en GitHub" de la Fase 0.
- Próxima tarea: **F0-T10 — Revisar convenciones de nombres, rutas y commits**.

### 2026-12-01 — Fase 0: convenciones de nombres y rutas (F0-T10)

- Se revisó la estructura contra las convenciones del §9 del plan y se corrigieron tres violaciones concretas:
  - Ruta `app/Dashboard/` renombrada a `app/dashboard/` (URL `/dashboard`, minúscula). Renombrado en dos pasos por la insensibilidad a mayúsculas de Windows.
  - `app/login/page.tsx`: la función `Home` pasó a `LoginPage` para no duplicar el nombre de la landing.
  - `app/login/page.tsx`: el identificador `contraseña`/`setContraseña` pasó a `contrasena`/`setContrasena` (sin `ñ`); el texto visible "Contraseña" no cambia.
- `README.md`: CI marcada como ✅, árbol actualizado a `dashboard/` y próximos pasos reordenados.
- No se tocó lógica de la aplicación; solo nombres, ruta y documentación.
- Verificación: build ✅, lint ✅, typecheck ✅. Build genera `/`, `/login` y `/dashboard`.
- Próxima tarea: **F0-T11 — Evaluar y aplicar actualización de dependencias vulnerables**.

### 2026-12-01 — Fase 0 cerrada: dependencias al día (F0-T11)

- Se actualizó Next.js `16.2.4 → 16.4.6` y `eslint-config-next` a la misma versión.
- `npm audit fix` corrigió las transitivas restantes (`nanoid`, `source-map-js`, `baseline-browser-mapping`).
- Resultado: `npm audit --omit=dev` y `npm audit` completo en **0 vulnerabilidades** (antes: 1 crítica, 4 altas, 1 moderada).
- Verificación tras limpiar `.next`: build ✅, lint ✅, typecheck ✅. Rutas `/`, `/login`, `/dashboard`.
- Con esto se cumplen todos los criterios de salida de la Fase 0. La próxima sesión empieza la Fase 1.
- Próxima tarea: **F1-T1 — Definir entidades, relaciones, cardinalidades y restricciones**.

### 2026-12-21 — Corrección de nombre de archivo (documentación)

- Se renombró `docs/01_Vision_Proyectyo.md` a `docs/01_Vision_Proyecto.md` (error de tipeo en el nombre).
- Se actualizaron las dos referencias: `README.md` (§Documentación) y la bitácora del 2026-10-31.
- No se tocó código de la aplicación, ni la fase actual, ni la próxima tarea (sigue **F1-T1**).

### 2026-12-21 — Fase 1: modelo lógico de datos (F1-T1)

- Sesión de diseño basada en el flujo policial real explicado por el autor (Carabineros): hurto → retención por el guardia → acta de detención por civiles → detención por Carabineros → instrucción del fiscal (control de detención o libertad) → formalización → medida cautelar o de protección → cierre y seguimiento del área jurídica.
- Verificación previa: build ✅, lint ✅, typecheck ✅ (exit 0); sin cambios en código de aplicación.
- Decisiones acordadas y reflejadas en `docs/10_Modelo_Logico.md`:
  - SIGED es del retail; Carabineros, Fiscalía y Juzgado son datos del procedimiento, no usuarios.
  - `Caso` sin `sujeto_id`; participantes N:M vía `CasoSujeto` con `rol_participante`, `detenido`, `fecha_hora_detencion` y `resultado_fiscal`.
  - Reincidencia (D-005 actualizado): 3+ detenciones registradas, sin límite de tiempo; `casos válidos` solo informativo.
  - Medida (D-006 actualizado): destinatario siempre el sujeto; protegido persona, sucursal o cadena, exactamente uno; categoría `PROTECCION` / `CAUTELAR`; `numero_oficio`, `fecha_oficio`, `ruc` y/o `rit`.
  - Vigencia y reincidencia se calculan; no se almacenan.
  - Especies: sin tabla; `monto_especies` + `boleta_numero` + `boleta_anio`; el desglose se consulta en la BD de boletas.
  - Datos policiales: sin parte policial; `funcionario_detencion_nombre` y `unidad_policial` opcionales.
  - Línea de tiempo: `HitoProcesal` append-only que mueve `Caso.estado` en la misma transacción.
  - Visibilidad: Supervisor de tienda ve oficio/RUC/RIT; el Guardia no. El Supervisor externo de empresa de seguridad queda fuera del MVP, igual que los guardias externos.
  - Aislamiento por empresa reforzado con FKs compuestas `(empresa_id, id)`.
  - `Documento` y `SeguimientoCaso` diseñados pero diferidos a F6 (D-008).
- Se sincronizaron `docs/08_Reglas_Negocio_Unificadas.md` (v1.1) y la nota de `docs/04_Modelo_Datos_Conceptual.md`.
- Próxima tarea: **F1-T2 — Decidir IDs, timestamps, soft delete y auditoría**.

### 2026-12-21 — Fase 1: convenciones de IDs, fechas, soft delete y auditoría (F1-T2)

- Verificación previa: build ✅, lint ✅, typecheck ✅ (exit 0); sin cambios en código de aplicación.
- Se redactó `docs/adr/005-identificadores-timestamps-soft-delete-auditoria.md` (✅ Aceptado):
  - **IDs:** UUID v7 (`uuid` de PostgreSQL) para todas las entidades de dominio; excepción `Auditoria.id` con `bigint GENERATED ALWAYS AS IDENTITY`.
  - **Nombres y fechas:** base en `snake_case`, Prisma en `camelCase` con `@map`; `created_at`/`updated_at` `timestamptz` UTC (`@updatedAt`); `fecha_*` como `date`; `fecha_hora_*` como `timestamptz` UTC; interfaz en `America/Santiago`.
  - **Soft delete:** `deleted_at`, `deleted_by`, `deleted_motivo` en `Usuario`, `Sujeto`, `DocumentoIdentidad`, `Caso`, `MedidaCautelar` y `Documento` (F6); unicidades con índices parciales `WHERE deleted_at IS NULL` escritos en SQL de migración; `Usuario` usa `estado = INACTIVO` para baja normal y soft delete solo para cuentas erróneas; FKs `RESTRICT`.
  - **Auditoría:** append-only real con dos roles (`siged_app` solo `SELECT`/`INSERT`, sin `UPDATE`/`DELETE` sobre `Auditoria` y `HitoProcesal`; `siged_migrator` para DDL) más trigger `BEFORE UPDATE OR DELETE`; auditoría en la misma transacción de la acción; `Auditoria` con `detalle` jsonb mínimo.
- Se actualizaron `docs/10_Modelo_Logico.md` (v1.1), `docs/adr/README.md` (índice con ADR-005) y este plan.
- Próxima tarea: **F1-T3 — Instalar Prisma y PostgreSQL; crear `.env.example`**.

### 2026-12-27 — Fase 1: Prisma, PostgreSQL y `.env.example` (F1-T3)

- Verificación previa: build ✅, lint ✅, typecheck ✅ (exit 0); estado coincidía con el plan.
- Se instaló **PostgreSQL 19.0** con Scoop (`~\scoop\apps\postgresql\current`; datos en `~\scoop\persist\postgresql\data`; inicializado con `initdb`). Se inicia con `pg_ctl -D "$env:USERPROFILE\scoop\persist\postgresql\data" start`; no quedó registrado como servicio de Windows.
- Se creó la base `siged` (UTF8, timezone UTC, owner `siged_migrator`) y los roles `siged_app` y `siged_migrator` (ADR-005). Las credenciales locales quedaron en `.env` (ignorado por Git); `.env.example` contiene placeholders.
- Se instaló **Prisma ORM 7.10.1**: `prisma`, `@prisma/client`, `@prisma/adapter-pg`, `pg`, `dotenv` y `@types/pg`. Se eligió la rama 7 (no 8.0.1) porque el flujo del plan usa `schema.prisma` + `prisma migrate dev`; Prisma 8 cambia a contracts y otra API de migración.
- `npm audit` quedó en **0** (producción y completo): `overrides` `effect 3.22.6` y `mysql2 3.27.0` (dependencias del CLI de Prisma; la app no usa MySQL) y `npm audit fix` actualizó `semver`.
- Se creó `.env.example` con `DATABASE_URL` (rol `siged_app`) y `DIRECT_URL` (rol `siged_migrator`); `.gitignore` permite versionar `.env.example` (`!.env.example`). README actualizado.
- Verificación final: conexiones `psql` y `pg` como ambos roles OK; base con timezone UTC; `npx prisma --version` → 7.10.1; build ✅, lint ✅, typecheck ✅. Sin cambios en código de aplicación.
- Próxima tarea: **F1-T4 — Escribir `schema.prisma`** (incluye `prisma.config.ts` en Prisma 7).

### Día 1 — Arquitectura y React (unificado desde `avance diario.md`)

**Aprendí:**

- Next.js administra las rutas.
- La carpeta define la URL.
- `page.tsx` representa el contenido de la ruta.
- `layout.tsx` envuelve las páginas y evita repetir código.
- React utiliza JSX, que luego transforma internamente.
- HTML no tiene memoria.
- React utiliza el State para almacenar información temporal.
- La base de datos almacena información permanente.

**Reflexión:**

Comprendí que una aplicación web no es solamente HTML. Cada tecnología tiene una responsabilidad distinta: Next.js organiza las rutas, React construye la interfaz y el State mantiene los datos temporales hasta que se envían al servidor.

### 2026-10-19 — Registro histórico (unificado desde `PROYECTO_RUTA.md`, archivo eliminado)

- Primera sesión de análisis: se detectó `app/Dashboard/layout.tsx` vacío que rompía `/Dashboard`, 5 componentes vacíos y `constants/menu.ts` vacío.
- Login sin auth real (solo `preventDefault`), sin `prisma/`, sin middleware, sin API.
- Stack decidido: Next.js 16 + React 19 + Tailwind 4 + PostgreSQL + Prisma + RBAC + auditoría + soft delete.
- Este resumen reemplaza al archivo original para mantener un solo documento de inicio.

---

## 14. Historial del documento

| Versión | Fecha | Cambio |
|---|---|---|
| 1.0 | 2026-10-30 | Creación del plan de trabajo, fases, protocolo y bitácora |
| 1.1 | 2026-10-30 | Fase 0: build, typecheck y lint en verde; tareas F0-T1 a F0-T5 completadas; F0-T11 agregada |
| 1.2 | 2026-10-30 | D-001, D-004, D-005 y D-006 resueltas; documento 08 creado; F0-T6 completada |
| 1.3 | 2026-10-31 | Project charter creado en documento 09; F0-T7 completada |
| 1.4 | 2026-11-04 | Unificación: `avance diario.md` y `PROYECTO_RUTA.md` integrados aquí y eliminados; se corrige sección 7 (empieza en F0-T8); este archivo queda como único documento de inicio |
| 1.5 | 2026-11-04 | F0-T8 completada: `docs/adr/` con 001-004 creados; estado de pausa y §7 actualizados a F0-T9 |
| 1.6 | 2026-12-01 | F0-T9 completada: CI mínima en `.github/workflows/ci.yml`; reanudación verificada; §7 avanza a F0-T10 |
| 1.7 | 2026-12-01 | Push a `main` y primer run de CI en verde en GitHub (run 46768625200) |
| 1.8 | 2026-12-01 | F0-T10 completada: `/dashboard` en minúscula, `LoginPage`, `contrasena`; README y §7 actualizados |
| 1.9 | 2026-12-01 | F0-T11 completada: Next.js 16.4.6 y `npm audit` en 0; Fase 0 cerrada, §7 avanza a F1-T1 |
| 1.10 | 2026-12-21 | Renombrado `docs/01_Vision_Proyectyo.md` → `docs/01_Vision_Proyecto.md` y referencias actualizadas |
| 1.11 | 2026-12-21 | F1-T1 completada: `docs/10_Modelo_Logico.md`; D-005 y D-006 actualizadas; doc 08 v1.1 y doc 04 sincronizados; §7 avanza a F1-T2 |
| 1.12 | 2026-12-21 | F1-T2 completada: ADR-005 (UUID v7, timestamps UTC, soft delete con índices parciales, auditoría append-only con dos roles y trigger); `10_Modelo_Logico.md` v1.1; §7 avanza a F1-T3 |
| 1.13 | 2026-12-27 | F1-T3 completada: PostgreSQL 19 local + roles `siged_app`/`siged_migrator`, Prisma 7.10.1 con adapter pg, `.env.example` y `overrides` para `npm audit` en 0; §7 avanza a F1-T4 |
