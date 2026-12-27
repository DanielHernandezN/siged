# SIGED — Modelo Lógico de Datos v1.1

> **Tarea:** F1-T1 — Entidades, relaciones, cardinalidades y restricciones. F1-T2 — IDs, timestamps, soft delete y auditoría cerrados en [`adr/005-identificadores-timestamps-soft-delete-auditoria.md`](./adr/005-identificadores-timestamps-soft-delete-auditoria.md).
> **Fecha:** 2026-12-21
> **Estado:** modelo lógico vigente. Las convenciones de implementación están en el ADR-005. El `schema.prisma` se escribe en F1-T4.
> **Fuente de reglas:** [`08_Reglas_Negocio_Unificadas.md`](./08_Reglas_Negocio_Unificadas.md), actualizado con las decisiones de este documento.
> **Base:** [`04_Modelo_Datos_Conceptual.md`](./04_Modelo_Datos_Conceptual.md) + conversación de diseño del 2026-12-21 sobre el flujo policial real.
> **Alcance:** modelo lógico completo. Las entidades marcadas **F6** se diseñan aquí pero se implementan en la Fase 6 (D-008 pendiente).

---

## 1. Resumen y principios

1. **SIGED es del retail.** Una empresa con varias sucursales. Carabineros, Fiscalía y Juzgado de Garantía son *datos* del procedimiento, no usuarios del sistema.
2. **Aislamiento por empresa (D-001 / RN-001).** Toda entidad operativa lleva `empresa_id`; las relaciones entre entidades de la misma empresa se refuerzan con claves foráneas compuestas.
3. **Nada se borra físicamente (RN-015).** Soft delete donde hay eliminación lógica; estado en las demás; auditoría append-only (RN-014 / RN-020).
4. **Lo derivado no se guarda (RN-008 / RN-010).** Reincidencia, vigencia de medidas y edad se calculan en la consulta.
5. **Minimización (RN-019).** Sin fotografías, sin `parte_policial`, sin contraseñas en claro, sin datos reales en desarrollo.
6. **Identificadores en español, sin tildes ni `ñ`** (convención del plan §9.1).

### 1.1 Lectura del flujo real (origen del modelo)

```text
[1] Hurto en la sucursal -> el guardia retiene al sujeto
[2] Acta de detencion por civiles -> entrega a Carabineros
[3] Carabineros detiene (funcionario y unidad) -> da cuenta al fiscal
[4] Fiscal instruye: control de detencion  o  libertad
[5] Control de detencion / formalizacion -> eventual medida cautelar o de proteccion
[6] Seguimiento del area juridica hasta el cierre
```

---

## 2. Convenciones

### 2.1 Tipos lógicos

| Tipo lógico | Uso |
|---|---|
| `uuid` | Claves primarias y foráneas de dominio: UUID v7 almacenado como `uuid` de PostgreSQL (ADR-005). |
| `bigint` | Solo `Auditoria.id`: `bigint GENERATED ALWAYS AS IDENTITY` (ADR-005). |
| `texto(n)` | Cadenas acotadas. |
| `entero` | Montos en CLP, años, contadores. |
| `booleano` | Banderas. |
| `fecha` | Día calendario (`date`, sin hora). |
| `fecha_hora` | Fecha y hora con zona (`timestamptz`, UTC). |
| `enum(...)` | Conjunto cerrado de valores (§5). |
| `json` | Detalle estructurado libre (solo auditoría). |

### 2.2 Campos estándar y convenciones (ADR-005)

- **Todas las entidades** llevan `id` (PK) y `created_at`, `updated_at` (`timestamptz` en UTC; `updated_at` se mantiene con `@updatedAt`).
- **Entidades transaccionales** agregan `created_by`, `updated_by` (FK a `Usuario`, `NULL` cuando actúa el sistema).
- **Entidades con eliminación lógica** agregan `deleted_at` (`timestamptz`), `deleted_by` (FK a `Usuario`), `deleted_motivo` (texto). Aplican a `Usuario`, `Sujeto`, `DocumentoIdentidad`, `Caso`, `MedidaCautelar` y `Documento` (F6).
- `fecha_*` = `date` sin hora; `fecha_hora_*` = `timestamptz` en UTC. La interfaz muestra en `America/Santiago`.
- Base de datos en `snake_case`; Prisma en `camelCase` con `@map` / `@@map` (ej. `empresaId @map("empresa_id")`).
- Los catálogos globales (`Rol`, `Permiso`, `Delito`) no llevan `empresa_id`.
- Los campos estándar no se repiten en las tablas del §4.
- Las unicidades que deben ignorar borrados se implementan como **índices únicos parciales** `WHERE deleted_at IS NULL` en SQL de la migración (Prisma no los expresa en el schema).
- `Auditoria` y `HitoProcesal` son append-only: el rol `siged_app` solo puede `SELECT`/`INSERT` sobre ellas y un trigger `BEFORE UPDATE OR DELETE` lanza excepción. `siged_migrator` es el rol de migraciones (ADR-005).
- `Usuario` usa `estado = INACTIVO` para la desactivación normal y soft delete solo para cuentas creadas por error.

### 2.3 Aislamiento por empresa (RN-001)

Además de filtrar por `empresa_id` en cada consulta, la base refuerza la coherencia con **claves foráneas compuestas**:

- `Sucursal`, `Usuario`, `Sujeto`, `Caso` exponen `UNIQUE (empresa_id, id)`.
- Toda tabla que referencia a una de ellas llevando `empresa_id` usa el par `(empresa_id, <fk>)`, de modo que **no se puede asociar un registro de la empresa A a uno de la empresa B**.
- Aplica a: `Usuario.sucursal_id`, `Caso.sucursal_id`, `Caso.guardia_retuvo_id`, `CasoSujeto.caso_id`, `CasoSujeto.sujeto_id`, `DocumentoIdentidad.sujeto_id`, `MedidaCautelar.sujeto_id`, `MedidaCautelar.protegido_usuario_id`, `MedidaCautelar.protegido_sucursal_id`, y las equivalentes de `Documento` (F6).
- `CasoDelito`, `HitoProcesal` y `SeguimientoCaso` no llevan `empresa_id` propio: heredan el de `Caso`.

---

## 3. Diagrama de entidades

```text
Empresa 1──N Sucursal
Empresa 1──N Usuario N──1 Rol N──N Permiso   (via RolPermiso)
Usuario N──1 Sucursal (opcional: NULL = toda la empresa)

Empresa 1──N Sujeto 1──N DocumentoIdentidad

Empresa 1──N Caso N──1 Sucursal
Caso N──1 Usuario (guardia_retuvo)   [opcional]
Caso 1──N CasoSujeto N──1 Sujeto
Caso 1──N CasoDelito N──1 Delito
Caso 1──N HitoProcesal
Caso 1──N Documento                  [F6]

Sujeto 1──N MedidaCautelar
MedidaCautelar N──1 Usuario          [protegido PERSONA]
MedidaCautelar N──1 Sucursal         [protegido SUCURSAL]
MedidaCautelar N──1 Empresa          [protegido EMPRESA, sin FK]

Usuario 1──N Auditoria
```

---

## 4. Entidades

### 4.1 Organización

#### `Empresa`
| Campo | Tipo | Nulo | Regla |
|---|---|---|---|
| `id` | uuid | no | PK |
| `nombre` | texto(200) | no | |
| `rut` | texto(12) | no | ÚNICO; formato normalizado (F1-T4) |
| `estado` | enum(`EstadoEmpresa`) | no | default `ACTIVA` |

#### `Sucursal`
| Campo | Tipo | Nulo | Regla |
|---|---|---|---|
| `id` | uuid | no | PK |
| `empresa_id` | uuid | no | FK → `Empresa.id`, RESTRICT |
| `nombre` | texto(160) | no | |
| `codigo` | texto(20) | no | UQ parcial `(empresa_id, codigo)` |
| `direccion` | texto(250) | sí | |
| `estado` | enum(`EstadoSucursal`) | no | default `ACTIVA` |

- `UNIQUE (empresa_id, id)` para las claves compuestas del §2.3.

### 4.2 Acceso

#### `Rol` *(catálogo global)*
| Campo | Tipo | Nulo | Regla |
|---|---|---|---|
| `id` | uuid | no | PK |
| `nombre` | texto(60) | no | ÚNICO |
| `descripcion` | texto(250) | sí | |
| `estado` | enum(`EstadoCatalogo`) | no | default `ACTIVO` |

Roles semilla (F1-T6): `Guardia`, `Supervisor`, `Encargado de Seguridad`, `Subgerente`, `Gerente`.
El **Supervisor externo de empresa de seguridad** queda **fuera del MVP**, igual que los guardias de empresas externas (plan §3.4). Si más adelante se incorpora, será un rol propio sin permiso sobre datos de la causa.

#### `Permiso` *(catálogo global)*
| Campo | Tipo | Nulo | Regla |
|---|---|---|---|
| `id` | uuid | no | PK |
| `codigo` | texto(60) | no | ÚNICO; formato `recurso:accion` (ej. `sujeto:crear`) |
| `nombre` | texto(100) | no | |
| `descripcion` | texto(250) | sí | |

#### `RolPermiso`
| Campo | Tipo | Nulo | Regla |
|---|---|---|---|
| `rol_id` | uuid | no | FK → `Rol.id`, PK |
| `permiso_id` | uuid | no | FK → `Permiso.id`, PK |

- PK compuesta `(rol_id, permiso_id)`.

#### `Usuario`
| Campo | Tipo | Nulo | Regla |
|---|---|---|---|
| `id` | uuid | no | PK |
| `empresa_id` | uuid | no | FK → `Empresa.id`, RESTRICT |
| `sucursal_id` | uuid | sí | FK compuesta → `Sucursal (empresa_id, id)`; `NULL` = toda la empresa |
| `rol_id` | uuid | no | FK → `Rol.id`, RESTRICT (un rol por usuario) |
| `nombre` | texto(100) | no | |
| `apellido` | texto(100) | no | |
| `email` | texto(160) | no | ÚNICO (login y contacto) |
| `username` | texto(60) | no | ÚNICO |
| `password_hash` | texto(255) | no | Argon2id (F2-T4); nunca se serializa al cliente |
| `estado` | enum(`EstadoUsuario`) | no | default `ACTIVO`; `INACTIVO` equivale a desactivación lógica |

- Soft delete: `deleted_at`, `deleted_by`, `deleted_motivo`.
- `UNIQUE (empresa_id, id)`.
- `sucursal_id` obligatorio en la práctica para Guardia, Supervisor y Encargado; `NULL` para Gerente y Subgerente (se valida en la capa de dominio, no con un CHECK de rol).

### 4.3 Personas

#### `Sujeto`
| Campo | Tipo | Nulo | Regla |
|---|---|---|---|
| `id` | uuid | no | PK |
| `empresa_id` | uuid | no | FK → `Empresa.id`, RESTRICT |
| `nombres` | texto(150) | no | |
| `apellidos` | texto(150) | no | |
| `fecha_nacimiento` | fecha | sí | la edad se calcula; nunca se guarda |
| `genero` | enum(`Genero`) | sí | |
| `nacionalidad` | texto(80) | sí | |
| `estado_civil` | enum(`EstadoCivil`) | sí | |

- Soft delete. `UNIQUE (empresa_id, id)`.
- **No** se guardan: `reincidente` (se calcula por RN-008), edad, fotografía (RN-019).
- La unicidad se controla por el documento principal vigente (§ `DocumentoIdentidad`), no por nombre.

#### `DocumentoIdentidad`
| Campo | Tipo | Nulo | Regla |
|---|---|---|---|
| `id` | uuid | no | PK |
| `empresa_id` | uuid | no | FK → `Empresa.id`, RESTRICT |
| `sujeto_id` | uuid | no | FK compuesta → `Sujeto (empresa_id, id)` |
| `tipo` | enum(`TipoDocumentoIdentidad`) | no | RUN, PASAPORTE, DNI_EXTRANJERO, DOCUMENTO_PROVISORIO, OTRO |
| `numero` | texto(30) | no | normalizado (sin puntos; con guion en RUN) |
| `es_principal` | booleano | no | default `false` |
| `estado` | enum(`EstadoDocumentoIdentidad`) | no | `VIGENTE` \| `REEMPLAZADO` |
| `fecha_emision` | fecha | sí | |

**Reglas:**
- UQ parcial `(sujeto_id) WHERE es_principal AND estado = 'VIGENTE' AND deleted_at IS NULL` → **máximo un documento principal vigente por sujeto**.
- UQ parcial `(empresa_id, tipo, numero) WHERE es_principal AND estado = 'VIGENTE' AND deleted_at IS NULL` → **ningún documento principal vigente repetido en la empresa** (RN-002).
- `CHECK (NOT es_principal OR estado = 'VIGENTE')`.
- Cambio de provisional a definitivo (RN-004): en una transacción, el anterior pasa a `es_principal = false, estado = 'REEMPLAZADO'` y el nuevo a `es_principal = true, estado = 'VIGENTE'`. El historial no se borra.
- La advertencia de duplicados por nombre + documento + fecha de nacimiento (RN-003) es una búsqueda de dominio, no un constraint.

---

### 4.4 Casos

#### `Caso`
| Campo | Tipo | Nulo | Regla |
|---|---|---|---|
| `id` | uuid | no | PK |
| `empresa_id` | uuid | no | FK → `Empresa.id`, RESTRICT |
| `sucursal_id` | uuid | no | FK compuesta → `Sucursal (empresa_id, id)` (RN-005) |
| `guardia_retuvo_id` | uuid | sí | FK compuesta → `Usuario (empresa_id, id)`; guardia que retuvo al sujeto |
| `fecha_hora_hecho` | fecha_hora | no | momento del hurto/hecho |
| `descripcion` | texto(2000) | no | relato del hecho |
| `estado` | enum(`EstadoCaso`) | no | default `REGISTRADO`; transiciones §5.2 |
| `monto_especies` | entero | sí | CLP; `CHECK (monto_especies >= 0)`; suma de lo hurtado |
| `boleta_numero` | texto(30) | sí | referencia a la boleta de venta |
| `boleta_anio` | entero | sí | `CHECK (boleta_anio BETWEEN 2000 AND 2100)` |
| `funcionario_detencion_nombre` | texto(150) | sí | ej. `Cabo 1ro. Daniel Hernández Norambuena` |
| `unidad_policial` | texto(150) | sí | ej. `9na. Comisaría Pucón` |
| `observaciones` | texto(2000) | sí | |

**Reglas:**
- Soft delete (`deleted_at`, `deleted_by`, `deleted_motivo`). `UNIQUE (empresa_id, id)`.
- `CHECK ((boleta_numero IS NULL) = (boleta_anio IS NULL))` → boleta y año van juntos o no va ninguno.
- **No** existe `sujeto_id` (un caso tiene N participantes vía `CasoSujeto`).
- **No** existe `tipo_evento` ni `parte_policial`: la naturaleza del hecho va en `CasoDelito`; la causa penal va en `MedidaCautelar`.
- El desglose de especies no se guarda: con `boleta_numero` + `boleta_anio` se consulta la base de emisión de boletas si hace falta.

#### `CasoSujeto`
| Campo | Tipo | Nulo | Regla |
|---|---|---|---|
| `id` | uuid | no | PK |
| `empresa_id` | uuid | no | FK → `Empresa.id`, RESTRICT |
| `caso_id` | uuid | no | FK compuesta → `Caso (empresa_id, id)` |
| `sujeto_id` | uuid | no | FK compuesta → `Sujeto (empresa_id, id)` |
| `rol_participante` | enum(`RolParticipante`) | no | AUTOR, COMPLICE, VICTIMA, TRABAJADOR_AFECTADO, TESTIGO |
| `detenido` | booleano | no | default `false` |
| `fecha_hora_detencion` | fecha_hora | sí | obligatoria si `detenido = true` |
| `resultado_fiscal` | enum(`ResultadoFiscal`) | sí | PENDIENTE, CONTROL_DETENCION, LIBERTAD |

**Reglas:**
- `UNIQUE (caso_id, sujeto_id, rol_participante)` → un mismo sujeto puede aparecer en dos roles distintos del mismo caso, pero no repetir el mismo rol.
- `CHECK ((detenido AND fecha_hora_detencion IS NOT NULL AND resultado_fiscal IS NOT NULL) OR (NOT detenido AND fecha_hora_detencion IS NULL AND resultado_fiscal IS NULL))`.
- Sin soft delete propio: la corrección de un participante se audita; el caso se elimina lógicamente como conjunto.
- Es la tabla que responde **detenciones por sucursal y período** y **reincidencia**.

#### `Delito` *(catálogo global)*
| Campo | Tipo | Nulo | Regla |
|---|---|---|---|
| `id` | uuid | no | PK |
| `nombre` | texto(100) | no | ÚNICO |
| `descripcion` | texto(250) | sí | |
| `estado` | enum(`EstadoCatalogo`) | no | default `ACTIVO` |

#### `CasoDelito`
| Campo | Tipo | Nulo | Regla |
|---|---|---|---|
| `id` | uuid | no | PK |
| `caso_id` | uuid | no | FK → `Caso.id`, RESTRICT |
| `delito_id` | uuid | no | FK → `Delito.id`, RESTRICT |
| `observacion` | texto(500) | sí | |

- `UNIQUE (caso_id, delito_id)`.

#### `HitoProcesal` *(append-only)*
| Campo | Tipo | Nulo | Regla |
|---|---|---|---|
| `id` | uuid | no | PK |
| `caso_id` | uuid | no | FK → `Caso.id`, RESTRICT |
| `tipo` | enum(`TipoHito`) | no | §5.1 |
| `fecha_hora` | fecha_hora | no | cuándo ocurrió el hito |
| `usuario_id` | uuid | no | FK → `Usuario.id`, RESTRICT; quién lo registra |
| `detalle` | texto(2000) | sí | resultado, observaciones, número de resolución |

- Solo `INSERT`; sin `UPDATE` ni `DELETE` (se refuerza con permisos/trigger como `Auditoria`).
- Índice `(caso_id, fecha_hora)`.
- Cada hito dispara, en la misma transacción, la transición de estado que corresponda (§5.3).

### 4.5 Medidas

#### `MedidaCautelar`
| Campo | Tipo | Nulo | Regla |
|---|---|---|---|
| `id` | uuid | no | PK |
| `empresa_id` | uuid | no | FK → `Empresa.id`, RESTRICT |
| `sujeto_id` | uuid | no | FK compuesta → `Sujeto (empresa_id, id)`; **destinatario** (siempre el imputado) |
| `categoria` | enum(`CategoriaMedida`) | no | `PROTECCION` \| `CAUTELAR` |
| `tipo_medida` | enum(`TipoMedida`) | no | §5.1 |
| `protegido_tipo` | enum(`ProtegidoTipo`) | no | `PERSONA` \| `SUCURSAL` \| `EMPRESA` |
| `protegido_usuario_id` | uuid | sí | FK compuesta → `Usuario (empresa_id, id)`; guardia o víctima (si `PERSONA`) |
| `protegido_sucursal_id` | uuid | sí | FK compuesta → `Sucursal (empresa_id, id)` (si `SUCURSAL`) |
| `numero_oficio` | texto(60) | no | oficio que instruye la medida |
| `fecha_oficio` | fecha | sí | |
| `ruc` | texto(40) | sí | Rol Único de Causa (Fiscalía) |
| `rit` | texto(40) | sí | Rol Interno del Tribunal (Juzgado de Garantía) |
| `fecha_inicio` | fecha | no | |
| `fecha_termino` | fecha | sí | `CHECK (fecha_termino IS NULL OR fecha_termino >= fecha_inicio)` |
| `estado` | enum(`EstadoMedida`) | no | `DECRETADA` \| `ANULADA`; default `DECRETADA` |
| `descripcion` | texto(1000) | sí | contenido operativo u observaciones |
| `usuario_registro_id` | uuid | no | FK → `Usuario.id`, RESTRICT |

**Reglas:**
- `CHECK` de protegido exactamente uno:
  ```text
  (protegido_tipo = 'PERSONA' AND protegido_usuario_id IS NOT NULL AND protegido_sucursal_id IS NULL)
  OR (protegido_tipo = 'SUCURSAL' AND protegido_sucursal_id IS NOT NULL AND protegido_usuario_id IS NULL)
  OR (protegido_tipo = 'EMPRESA' AND protegido_usuario_id IS NULL AND protegido_sucursal_id IS NULL)
  ```
- `CHECK (ruc IS NOT NULL OR rit IS NOT NULL)` → la causa siempre se identifica por al menos uno.
- **No** se guarda `vigente`: se calcula con `estado` + fechas (RN-010, §9).
- La `categoria` **no** restringe `protegido_tipo`: una `CAUTELAR` también puede proteger a una persona (prohibición de aproximarse al guardia). Regla blanda de dominio, no CHECK.
- Soft delete (`deleted_at`, `deleted_by`, `deleted_motivo`). `UNIQUE (empresa_id, id)`.

### 4.6 Auditoría

#### `Auditoria` *(append-only)*
| Campo | Tipo | Nulo | Regla |
|---|---|---|---|
| `id` | bigint identity | no | PK |
| `empresa_id` | uuid | no | FK → `Empresa.id`, RESTRICT |
| `usuario_id` | uuid | sí | FK → `Usuario.id`, RESTRICT; `NULL` = acción del sistema |
| `accion` | texto(60) | no | ej. `sujeto.crear`, `caso.modificar`, `medida.ver_datos_judiciales`, `documento.descargar` |
| `entidad` | texto(60) | no | tabla afectada (ej. `Caso`) |
| `entidad_id` | uuid | sí | id del registro afectado |
| `fecha_hora` | fecha_hora | no | default ahora |
| `detalle` | json | sí | datos mínimos del cambio, **sin reproducir PII innecesaria** |
| `ip_origen` | texto(45) | sí | IPv4/IPv6 |

- Sin `updated_at` ni soft delete. La aplicación no tiene `UPDATE` ni `DELETE`; se refuerza con permisos de BD + trigger (RN-020).
- No se puede borrar en cascada desde `Usuario` ni `Empresa` (RESTRICT).
- Índices: `(empresa_id, fecha_hora)`, `(entidad, entidad_id)`, `(usuario_id, fecha_hora)`.

### 4.7 Entidades diferidas a Fase 6 (D-008 pendiente)

Se diseñan ahora para no rediseñar; **no** entran en `schema.prisma` hasta F6.

#### `Documento` *(F6)*
`id`, `empresa_id`, `caso_id?`, `medida_id?`, `tipo_documento`, `nombre_archivo`, `mime_type`, `tamano_bytes`, `hash_sha256`, `storage_key` (privado, nunca público), `fecha_carga`, `usuario_carga_id`, `estado`, soft delete.
`CHECK (caso_id IS NOT NULL OR medida_id IS NOT NULL)`. El oficio de una medida se asocia por `medida_id`.

#### `SeguimientoCaso` *(F6)*
`id`, `caso_id`, `usuario_id`, `fecha_hora`, `tipo`, `descripcion`, `estado`.
Complementa a `HitoProcesal`: los hitos son la estructura que mueve el estado; el seguimiento son anotaciones libres del área jurídica (comunicaciones con Fiscalía, entrega de evidencia, etc.).

---

## 5. Enums, estados y transiciones

### 5.1 Enums

| Enum | Valores |
|---|---|
| `EstadoEmpresa` | `ACTIVA`, `INACTIVA` |
| `EstadoSucursal` | `ACTIVA`, `INACTIVA` |
| `EstadoCatalogo` | `ACTIVO`, `INACTIVO` |
| `EstadoUsuario` | `ACTIVO`, `INACTIVO` |
| `Genero` | `MASCULINO`, `FEMENINO`, `OTRO`, `NO_INFORMA` |
| `EstadoCivil` | `SOLTERO`, `CASADO`, `DIVORCIADO`, `VIUDO`, `CONVIVIENTE`, `OTRO`, `NO_INFORMA` |
| `TipoDocumentoIdentidad` | `RUN`, `PASAPORTE`, `DNI_EXTRANJERO`, `DOCUMENTO_PROVISORIO`, `OTRO` |
| `EstadoDocumentoIdentidad` | `VIGENTE`, `REEMPLAZADO` |
| `EstadoCaso` | `REGISTRADO`, `EN_INVESTIGACION`, `CONFIRMADO`, `CERRADO`, `DESCARTADO`, `ANULADO` |
| `RolParticipante` | `AUTOR`, `COMPLICE`, `VICTIMA`, `TRABAJADOR_AFECTADO`, `TESTIGO` |
| `ResultadoFiscal` | `PENDIENTE`, `CONTROL_DETENCION`, `LIBERTAD` |
| `TipoHito` | `DETENCION_CIVIL`, `ENTREGA_CARABINEROS`, `DETENCION_POLICIAL`, `INSTRUCCION_FISCAL`, `CONTROL_DETENCION`, `LIBERTAD`, `FORMALIZACION`, `MEDIDA_CAUTELAR`, `CIERRE`, `DESCARTE`, `ANULACION` |
| `CategoriaMedida` | `PROTECCION`, `CAUTELAR` |
| `TipoMedida` | `PRISION_PREVENTIVA`, `ARRESTO_DOMICILIARIO_TOTAL`, `ARRESTO_DOMICILIARIO_PARCIAL`, `PROHIBICION_INGRESO`, `PROHIBICION_ACERCAMIENTO`, `PROHIBICION_COMUNICACION`, `FIRMA_PERIODICA`, `OTRA` |
| `ProtegidoTipo` | `PERSONA`, `SUCURSAL`, `EMPRESA` |
| `EstadoMedida` | `DECRETADA`, `ANULADA` |

### 5.2 Transiciones de `Caso.estado` (RN-007)

```text
REGISTRADO          -> EN_INVESTIGACION
REGISTRADO          -> CONFIRMADO
REGISTRADO          -> DESCARTADO
EN_INVESTIGACION    -> CONFIRMADO
EN_INVESTIGACION    -> DESCARTADO
CONFIRMADO          -> CERRADO
CONFIRMADO          -> ANULADO
CERRADO             -> ANULADO
```

- Cualquier otra transición se rechaza en el dominio.
- Un caso `ANULADO` no se modifica.

### 5.3 Hitos y efecto en el estado

| Hito | Transición de estado | Efecto en participantes |
|---|---|---|
| `DETENCION_CIVIL` | inicio en `REGISTRADO` | crea `CasoSujeto` del detenido con `resultado_fiscal = PENDIENTE` |
| `ENTREGA_CARABINEROS` | `REGISTRADO → EN_INVESTIGACION` | — |
| `DETENCION_POLICIAL` | `REGISTRADO → EN_INVESTIGACION` | — |
| `INSTRUCCION_FISCAL` | sin cambio | — |
| `CONTROL_DETENCION` | `EN_INVESTIGACION → CONFIRMADO` | `resultado_fiscal = CONTROL_DETENCION` en los detenidos |
| `LIBERTAD` | sin cambio (la investigación puede seguir) | `resultado_fiscal = LIBERTAD` en los detenidos |
| `FORMALIZACION` | `EN_INVESTIGACION → CONFIRMADO` | — |
| `MEDIDA_CAUTELAR` | exige `CONFIRMADO`; registra la `MedidaCautelar` | — |
| `CIERRE` | `CONFIRMADO → CERRADO` | — |
| `DESCARTE` | `REGISTRADO`/`EN_INVESTIGACION → DESCARTADO` | — |
| `ANULACION` | `CONFIRMADO`/`CERRADO → ANULADO` | — |

El hito y la transición ocurren en **la misma transacción**: nunca hay un hito sin su estado coherente.

---

## 6. Relaciones y cardinalidades

| Relación | Cardinalidad | Implementación | ON DELETE |
|---|---|---|---|
| `Empresa` – `Sucursal` | 1 : N | `Sucursal.empresa_id` | RESTRICT |
| `Empresa` – `Usuario` | 1 : N | `Usuario.empresa_id` | RESTRICT |
| `Sucursal` – `Usuario` | 1 : N (0..1 por usuario) | `Usuario.sucursal_id` nullable | RESTRICT |
| `Rol` – `Permiso` | N : M | `RolPermiso` | RESTRICT |
| `Rol` – `Usuario` | 1 : N | `Usuario.rol_id` | RESTRICT |
| `Empresa` – `Sujeto` | 1 : N | `Sujeto.empresa_id` | RESTRICT |
| `Sujeto` – `DocumentoIdentidad` | 1 : N | `DocumentoIdentidad.sujeto_id` | RESTRICT |
| `Empresa` – `Caso` | 1 : N | `Caso.empresa_id` | RESTRICT |
| `Sucursal` – `Caso` | 1 : N | `Caso.sucursal_id` | RESTRICT |
| `Usuario` – `Caso` (guardia que retuvo) | 1 : N (opcional) | `Caso.guardia_retuvo_id` | RESTRICT |
| `Caso` – `Sujeto` | **N : M** | `CasoSujeto` (con atributos propios) | RESTRICT |
| `Caso` – `Delito` | N : M | `CasoDelito` | RESTRICT |
| `Caso` – `HitoProcesal` | 1 : N | `HitoProcesal.caso_id` | RESTRICT |
| `Sujeto` – `MedidaCautelar` | 1 : N | `MedidaCautelar.sujeto_id` (destinatario) | RESTRICT |
| `Usuario` – `MedidaCautelar` | 1 : N | `protegido_usuario_id` (protegido PERSONA) | RESTRICT |
| `Sucursal` – `MedidaCautelar` | 1 : N | `protegido_sucursal_id` (protegido SUCURSAL) | RESTRICT |
| `Empresa` – `MedidaCautelar` | 1 : N | `protegido_tipo = EMPRESA` (sin FK) | — |
| `Caso` – `Documento` *(F6)* | 1 : N | `Documento.caso_id` | RESTRICT |
| `MedidaCautelar` – `Documento` *(F6)* | 1 : N | `Documento.medida_id` | RESTRICT |
| `Caso` – `SeguimientoCaso` *(F6)* | 1 : N | `SeguimientoCaso.caso_id` | RESTRICT |
| `Empresa` – `Auditoria` | 1 : N | `Auditoria.empresa_id` | RESTRICT |
| `Usuario` – `Auditoria` | 1 : N (opcional) | `Auditoria.usuario_id` nullable | RESTRICT |

No hay borrado físico en ninguna relación: todas las FK son `RESTRICT`. Las eliminaciones lógicas se hacen por `deleted_at`.

---

## 7. Restricciones

### 7.1 Aplicadas por la base de datos

| Entidad | Restricción |
|---|---|
| `Sucursal` | `UNIQUE (empresa_id, codigo)` |
| `Rol` | `UNIQUE (nombre)` |
| `Permiso` | `UNIQUE (codigo)` |
| `RolPermiso` | PK `(rol_id, permiso_id)` |
| `Usuario` | `UNIQUE (email)`, `UNIQUE (username)`, FK compuesta de sucursal |
| `DocumentoIdentidad` | un solo principal `VIGENTE` por sujeto; `(empresa_id, tipo, numero)` único entre principales `VIGENTE`; `es_principal` implica `VIGENTE` |
| `Caso` | `monto_especies >= 0`; boleta y año juntos o ninguno; FK compuesta a sucursal y guardia |
| `CasoSujeto` | `UNIQUE (caso_id, sujeto_id, rol_participante)`; `detenido` exige fecha y resultado fiscal, y viceversa |
| `CasoDelito` | `UNIQUE (caso_id, delito_id)` |
| `MedidaCautelar` | exactamente un protegido según `protegido_tipo`; `ruc` o `rit`; `fecha_termino >= fecha_inicio`; FKs compuestas |
| `Auditoria` | sin `UPDATE`/`DELETE`: el rol `siged_app` solo tiene `SELECT`/`INSERT` y un trigger lanza excepción (ADR-005) |
| `HitoProcesal` | sin `UPDATE`/`DELETE`: mismo tratamiento que `Auditoria` (`siged_app` + trigger) |
| Todas | FKs `ON DELETE RESTRICT`; unicidades parciales con `WHERE deleted_at IS NULL` donde aplique |

### 7.2 Aplicadas por el dominio (servidor)

- Transiciones de `Caso.estado` (§5.2) y efecto de cada hito (§5.3).
- Cálculo de reincidencia (§9.1) y vigencia (§9.2).
- Advertencia de duplicados por nombre + documento + fecha de nacimiento (RN-003); no bloquea automáticamente.
- Filtro de visibilidad de campos judiciales (§10) antes de responder al cliente.
- Regla blanda `PROTECCION → PERSONA` / `CAUTELAR → espacio físico`: se advierte, no se impide.
- Validación de que un `Caso` `ANULADO` no se modifica.
- Búsqueda y descarga de documentos (F6) con validación de permiso y auditoría.

---

## 8. Índices propuestos

| Tabla | Índice | Para qué |
|---|---|---|
| `Sujeto` | `(empresa_id, apellidos, nombres)` | búsqueda por nombre |
| `Sujeto` | `(empresa_id, fecha_nacimiento)` | búsqueda y detección de duplicados |
| `DocumentoIdentidad` | `(numero)` | búsqueda por documento |
| `DocumentoIdentidad` | parciales de unicidad del §7.1 | integridad de identidad |
| `Caso` | `(empresa_id, sucursal_id, fecha_hora_hecho)` | reportes por local y período |
| `Caso` | `(empresa_id, estado)` | filtros por estado |
| `Caso` | `(guardia_retuvo_id)` | historial por guardia |
| `CasoSujeto` | `(empresa_id, sujeto_id, detenido, fecha_hora_detencion)` | reincidencia, historial y ficha |
| `CasoSujeto` | `(caso_id)` | participantes de un caso |
| `HitoProcesal` | `(caso_id, fecha_hora)` | línea de tiempo del caso |
| `MedidaCautelar` | `(empresa_id, sujeto_id, estado)` | medidas vigentes de un sujeto |
| `MedidaCautelar` | `(empresa_id, protegido_tipo, protegido_sucursal_id, estado)` | alertas de una sucursal |
| `MedidaCautelar` | `(empresa_id, protegido_usuario_id, estado)` | alertas de un guardia |
| `Auditoria` | `(empresa_id, fecha_hora)` | consulta de auditoría |
| `Auditoria` | `(entidad, entidad_id)` | trazabilidad de un registro |
| `Auditoria` | `(usuario_id, fecha_hora)` | actividad por usuario |

---

## 9. Cálculos derivados (no se almacenan)

### 9.1 Reincidencia (D-005 actualizado / RN-008)

```text
reincidente(sujeto, empresa) :=
  COUNT(CasoSujeto)
  WHERE sujeto_id = sujeto
    AND empresa_id = empresa
    AND detenido = true
    AND Caso.deleted_at IS NULL
  >= 3
```

- **Sin límite de tiempo.** No exige estado `CONFIRMADO`/`CERRADO` ni resultado fiscal.
- `casos_validos` = mismos filtros pero sobre `Caso.estado IN (CONFIRMADO, CERRADO)`: indicador informativo de la ficha.

### 9.2 Vigencia de una medida (RN-010)

```text
si estado = ANULADA                          -> ANULADA (no vigente)
si no fecha_inicio > hoy                     -> PROGRAMADA (no vigente)
si fecha_termino existe y fecha_termino < hoy -> VENCIDA (no vigente)
en cualquier otro caso                        -> VIGENTE
```

### 9.3 Alerta operativa (RN-011)

Al consultar al sujeto en un contexto (sucursal, usuario):

- `protegido_tipo = EMPRESA` → alerta en cualquier sucursal de la empresa.
- `protegido_tipo = SUCURSAL` y `protegido_sucursal_id = sucursal actual` → alerta en esa sucursal.
- `protegido_tipo = PERSONA` y `protegido_usuario_id = usuario actual` → alerta a ese guardia.

Solo se muestran medidas vigentes. La alerta expone categoría, tipo, protegido y vigencia; los datos de la causa solo a quien corresponde (§10).

### 9.4 Detenciones y procedimientos por sucursal y período

```text
detenciones(empresa, sucursal, desde, hasta) :=
  COUNT(CasoSujeto)
  WHERE empresa_id = empresa
    AND detenido = true
    AND fecha_hora_detencion >= desde AND fecha_hora_detencion < hasta
    AND Caso.sucursal_id = sucursal
    AND Caso.deleted_at IS NULL

procedimientos(empresa, sucursal, desde, hasta) :=
  COUNT(DISTINCT Caso.id)
  WHERE empresa_id = empresa
    AND sucursal_id = sucursal
    AND fecha_hora_hecho >= desde AND fecha_hora_hecho < hasta
    AND deleted_at IS NULL
```

Un caso con dos detenidos suma **2 detenciones y 1 procedimiento**.

### 9.5 Ficha resumen del sujeto

- Edad: calculada desde `fecha_nacimiento`.
- Total de detenciones y reincidencia (§9.1).
- Cantidad de casos y casos válidos.
- Último caso y última sucursal: `Caso` más reciente del sujeto vía `CasoSujeto`.
- Medidas vigentes y alerta (§9.2, §9.3).

---

## 10. Visibilidad por rol (RN-017 actualizado)

| Dato | Guardia | Supervisor externo (fuera del MVP) | Supervisor de tienda | Encargado / Subgerente / Gerente |
|---|---|---|---|---|
| Existe medida | ✅ | ✅ | ✅ | ✅ |
| `categoria`, `tipo_medida`, `protegido`, vigencia | ✅ | ✅ | ✅ | ✅ |
| `numero_oficio`, `fecha_oficio`, `ruc`, `rit`, `descripcion` | ❌ | ❌ | ✅ | ✅ |
| Documento de la medida (F6) | ❌ | ❌ | ✅ | ✅ |

- Los campos ocultos **no se envían al cliente**: el servidor arma la respuesta según el rol.
- Toda consulta de datos de la causa y toda descarga se auditan.
- El Supervisor externo de empresa de seguridad está **fuera del MVP** (mismo criterio que los guardias externos, plan §3.4). La columna queda como referencia para cuando se incorpore.

---

## 11. Cambios respecto a los documentos anteriores

| Fuente | Cambio | Motivo |
|---|---|---|
| Doc 04 (`Caso.sujeto_id`) | Se elimina; la relación es N:M vía `CasoSujeto` | Un caso tiene varios participantes (RN-006) |
| Doc 04 (`MedidaCautelar.vigente`, `tipo_alcance`) | Se eliminan; se agrega `categoria`, `protegido_tipo`, oficio, RUC/RIT | La medida es contra el sujeto; lo que varía es el protegido (D-006 actualizado) |
| Doc 04 (`tipo_evento`) | Se elimina; los delitos van en `CasoDelito` | Catálogo de delitos |
| Doc 08 (§5.1 `UsuarioSucursal`) | Diferido; en MVP `Usuario.sucursal_id` nullable | Suficiente para el MVP |
| Doc 08 (§5.1 `Especie`) | No existe tabla; `Caso.monto_especies` + `boleta_numero` + `boleta_anio` | El desglose se consulta en la BD de boletas |
| Doc 08 (D-005 / RN-008) | 3+ detenciones registradas, sin límite de tiempo | El caso que termina en libertad también cuenta |
| Doc 08 (D-006 / RN-009) | Destinatario = sujeto; protegido = persona, sucursal o empresa | Flujo real y ejemplo del juez de garantía |
| Doc 08 (RN-017) | Supervisor de tienda ve datos de la causa; guardia y supervisor externo no | Aclaración del negocio |
| Doc 04 (`parte_policial`) | No se almacena | La causa se identifica por RUC/RIT en la medida |
| Plan (`SeguimientoCaso`) | Se mantiene en F6; en el MVP la línea de tiempo es `HitoProcesal` | Seguimiento estructurado desde F4 |

---

## 12. Trazabilidad regla → modelo

| Regla | Dónde se cumple |
|---|---|
| RN-001 Aislamiento por empresa | `empresa_id` + FKs compuestas (§2.3) |
| RN-002 Unicidad del sujeto | `DocumentoIdentidad` UQ parciales |
| RN-003 Duplicados | Búsqueda en dominio sobre `Sujeto` + `DocumentoIdentidad` |
| RN-004 Historial de identificaciones | `DocumentoIdentidad.estado` + `es_principal` |
| RN-005 Caso en sucursal | `Caso.sucursal_id` NOT NULL |
| RN-006 Participantes | `CasoSujeto` + `rol_participante` |
| RN-007 Estados del caso | `EstadoCaso` + transiciones §5.2 |
| RN-008 Reincidencia | §9.1 |
| RN-009 Destinatario/protegido | CHECK de `MedidaCautelar` |
| RN-010 Vigencia | §9.2 (sin columna `vigente`) |
| RN-011 Alerta operativa | §9.3 |
| RN-012 Modificación de casos | RBAC + alcance por sucursal (F2) |
| RN-013 Seguimiento jurídico | `HitoProcesal` (MVP) + `SeguimientoCaso` (F6) |
| RN-014 / RN-020 Auditoría | `Auditoria` append-only |
| RN-015 Eliminación lógica | `deleted_at` / estado |
| RN-016 Documentos privados | `Documento` (F6) |
| RN-017 Información judicial protegida | §10 |
| RN-018 RBAC administrable | `Rol`, `Permiso`, `RolPermiso` |
| RN-019 Minimización | Sin fotos, sin parte policial, datos sintéticos |

---

## 13. Preguntas abiertas

**Resuelta 2026-12-21:** el Supervisor externo de empresa de seguridad queda **fuera del MVP**, igual que los guardias de empresas externas (§4.2, §10).

1. **Tipo de ID, timestamps, soft delete y auditoría:** se cierran en F1-T2.
2. **D-008 (documentos):** `Documento` y `SeguimientoCaso` quedan diseñados; su implementación se decide en F6.
3. **D-003 (almacenamiento):** se cierra en F6.

---

## 14. Historial

| Versión | Fecha | Cambio |
|---|---|---|
| 1.0 | 2026-12-21 | Modelo lógico inicial (F1-T1): entidades, relaciones, cardinalidades, restricciones, enums, índices y cálculos derivados |
| 1.1 | 2026-12-21 | F1-T2 cerrada: UUID v7 + `Auditoria` bigint identity, timestamps UTC, soft delete con índices parciales, auditoría append-only con dos roles y trigger (`ADR-005`) |

