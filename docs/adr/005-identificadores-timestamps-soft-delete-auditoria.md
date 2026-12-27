# ADR-005 — Identificadores, marcas de tiempo, borrado lógico y auditoría

- Estado: ✅ Aceptado
- Fecha: 2026-12-21
- Decisión vinculada: ninguna (soporta RN-014, RN-015 y RN-020)
- Fase que bloquea: Fase 1 (F1-T2)

## Contexto

Antes de escribir `schema.prisma` (F1-T4) hay que fijar cuatro convenciones que afectan todas las tablas:

- Cómo se identifican los registros, sin que un usuario pueda adivinar IDs ajenos (IDOR).
- Cómo se guardan fechas y horas, considerando que el negocio opera en Chile pero la base puede estar en otro huso.
- Cómo se implementa el borrado lógico de RN-015 sin romper las unicidades.
- Cómo se garantiza que la auditoría sea append-only de verdad (RN-020) y no solo por disciplina del código.

## Opciones consideradas

### Identificadores

1. **`bigint` autoincremental**
   - Pros: compacto, rápido, simple.
   - Contras: enumerable; expone volumen y permite probar IDs ajenos. Rechazada para entidades de dominio.

2. **UUID v4**
   - Pros: estándar, fácil de generar en Prisma.
   - Contras: aleatorio; fragmenta índices y ordena mal en el tiempo.

3. **UUID v7 para dominio + `bigint` identity solo para `Auditoria`**
   - Pros: no enumerable, ordenable por tiempo, buen rendimiento de índice; la auditoría es de alto volumen y solo se inserta, ahí conviene un entero secuencial.
   - Contras: 16 bytes por clave; UUID v7 debe generarse con una librería (Prisma o helper propio).

### Marcas de tiempo

1. **`timestamp` sin zona, hora de Chile**
   - Pros: lectura directa.
   - Contras: se rompe en cambios de horario y si el servidor está en otro huso. Rechazada.

2. **`timestamptz` en UTC, mostrar en `America/Santiago`**
   - Pros: estándar, sin ambigüedad; los `date` de calendario (nacimiento, oficio, vigencia) van sin hora.
   - Contras: la interfaz debe convertir siempre.

### Borrado lógico

1. **Booleano `eliminado`**
   - Pros: simple.
   - Contras: no dice cuándo, quién ni por qué. Rechazada.

2. **`deleted_at` + `deleted_by` + `deleted_motivo` + índices únicos parciales**
   - Pros: trazable; las unicidades se calculan solo sobre registros vigentes con `WHERE deleted_at IS NULL`.
   - Contras: los índices parciales se escriben con SQL en la migración, no en `schema.prisma`.

### Auditoría append-only

1. **Solo código (no llamar `update` ni `delete`)**
   - Pros: cero configuración.
   - Contras: un bug o un script puede modificar la auditoría. Insuficiente.

2. **Trigger que bloquea `UPDATE`/`DELETE`**
   - Pros: protege incluso al dueño de la tabla si el trigger es correcto.
   - Contras: no restringe `SELECT`/`INSERT` por rol.

3. **Dos roles de base de datos + trigger (elegida)**
   - Pros: `siged_app` (runtime) solo puede `SELECT`/`INSERT` en `Auditoria` y `HitoProcesal`; `siged_migrator` hace DDL. El trigger es la segunda barrera.
   - Contras: hay que administrar dos cadenas de conexión y dos roles por ambiente.

## Decisión

### 1. Identificadores

- Todas las entidades de dominio usan **UUID v7** almacenado como `uuid` de PostgreSQL (`@db.Uuid`), generado en la aplicación (se implementa en F1-T4/T9).
- Excepción: `Auditoria.id` usa `bigint GENERATED ALWAYS AS IDENTITY`.
- `Auditoria.entidad_id` sigue siendo `uuid` porque referencia el id de una entidad de dominio (o `NULL`).
- El formato concreto de generación (librería o helper propio) se verifica en F1-T4.

### 2. Nombres y fechas

- Base de datos en `snake_case`; Prisma en `camelCase` con `@map`/`@@map` (`empresaId @map("empresa_id")`).
- `created_at` y `updated_at` son `timestamptz` en UTC, con default `now()`. `updated_at` lo mantiene Prisma con `@updatedAt`.
- `fecha_*` (nacimiento, emisión, oficio, inicio, término) son `date` sin hora.
- `fecha_hora_*` (hecho, detención, hito, auditoría) son `timestamptz` en UTC.
- La interfaz muestra las fechas y horas en `America/Santiago`.
- `created_by` / `updated_by` son FK a `Usuario` y quedan `NULL` cuando actúa el sistema (seed, procesos automáticos).

### 3. Borrado lógico

- Columnas: `deleted_at timestamptz`, `deleted_by uuid` (FK a `Usuario`), `deleted_motivo text`.
- Entidades con soft delete: `Usuario`, `Sujeto`, `DocumentoIdentidad`, `Caso`, `MedidaCautelar` y `Documento` (F6).
- Sin soft delete: catálogos, tablas intermedias (`CasoSujeto`, `CasoDelito`, `RolPermiso`) y las append-only (`HitoProcesal`, `Auditoria`). Las correcciones en tablas intermedias se auditan.
- Las unicidades se implementan como **índices únicos parciales** en SQL dentro de la migración:
  - `Sucursal (empresa_id, codigo) WHERE deleted_at IS NULL`
  - `DocumentoIdentidad (sujeto_id) WHERE es_principal AND estado = 'VIGENTE' AND deleted_at IS NULL`
  - `DocumentoIdentidad (empresa_id, tipo, numero) WHERE es_principal AND estado = 'VIGENTE' AND deleted_at IS NULL`
- Ninguna FK usa `CASCADE`: todas son `RESTRICT`. El borrado físico no existe en la aplicación.
- `Usuario` mantiene ambos mecanismos: `estado = INACTIVO` para la desactivación normal (negocio) y soft delete solo para cuentas creadas por error. La desactivación no borra historial.
- Prisma no expresa índices parciales en el schema: se agregan con SQL en la migración (F1-T5) y se documentan para no perderlos en migraciones futuras.

### 4. Auditoría append-only

- Dos roles de base de datos:
  - `siged_app`: usuario de la aplicación en runtime. `SELECT`/`INSERT` en todas las tablas; **sin `UPDATE` ni `DELETE`** sobre `Auditoria` y `HitoProcesal`; sin DDL.
  - `siged_migrator`: dueño del esquema; ejecuta migraciones.
- Variables de entorno: `DATABASE_URL` (rol de aplicación) y `DIRECT_URL`/`MIGRATE_DATABASE_URL` (rol migrador). Detalle en `.env.example` (F1-T3).
- Doble barrera: permisos por rol **más** un trigger `BEFORE UPDATE OR DELETE` en `Auditoria` y `HitoProcesal` que lanza excepción.
- Campos de `Auditoria`: `id` (bigint identity), `empresa_id`, `usuario_id` (NULL si es sistema), `accion`, `entidad`, `entidad_id`, `fecha_hora`, `detalle` (jsonb con el mínimo necesario, sin PII innecesaria), `ip_origen`.
- La inserción en `Auditoria` ocurre en la **misma transacción** que la acción auditada; si la acción falla, no queda auditoría huérfana.
- `HitoProcesal` recibe el mismo tratamiento append-only (permisos + trigger) porque es la línea de tiempo judicial del caso.

En lenguaje simple: cada registro tiene una cédula larga y no adivinable; las horas se guardan en UTC y se muestran en hora de Chile; nada se borra, se marca como borrado; y la auditoría está en una caja fuerte donde la aplicación puede meter papeles pero no sacar ni cambiar los que ya están.

## Consecuencias

- **Positivo:** menos riesgo de IDOR; fechas sin ambigüedad; unicidades correctas con borrado lógico; auditoría a prueba de código defectuoso.
- **Negativo:** hay que generar y validar UUID v7; los índices parciales y los triggers viven en SQL de migración (no en `schema.prisma`); administrar dos roles y dos URLs de conexión.
- **Pendiente:** definir el generador de UUID v7 concreto y el archivo `.env.example` (F1-T3/T4); implementar roles, permisos, triggers e índices parciales en la primera migración (F1-T5); probar que `siged_app` no puede modificar `Auditoria` (F1-T8 y F8-T4).
