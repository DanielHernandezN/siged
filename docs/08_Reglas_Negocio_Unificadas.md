# SIGED — Reglas de Negocio Unificadas v1.0

> **Este documento es la fuente de verdad de las reglas de negocio del MVP.**
> Reemplaza las contradicciones entre `03_Reglas_Negocio.md` y `05_Roles_Permisos.md`.
> Si un documento anterior dice algo distinto, prevalece este archivo.
>
> **Última actualización:** 2026-10-30
> **Alcance:** MVP de SIGED
> **Decisiones base:** D-001, D-004, D-005 y D-006

---

## 1. Decisiones base

### D-001 — Una empresa con sucursales

SIGED se diseñará para **una empresa** con múltiples sucursales.

- Todos los datos operativos pertenecen a una empresa.
- Las sucursales de la misma empresa comparten la información.
- Empresas distintas no comparten información.
- Aunque el MVP sea para una empresa, las entidades principales incluirán `empresa_id` para no cerrar la puerta a una futura versión multiempresa.
- El MVP no incluye interfaz para administrar varias empresas.

**Consecuencia:** el aislamiento por empresa se implementa desde la Fase 1, aunque al inicio solo exista una empresa.

### D-004 — Roles, permisos y alcance

Se usarán permisos atómicos, no roles hardcodeados en el código.

- Un rol agrupa permisos.
- Un permiso representa una acción concreta: `sujeto:crear`, `caso:modificar`, `medida:registrar`, etc.
- Además del permiso, se valida el **alcance**: propia sucursal, toda la empresa o solo lectura.
- La autorización se valida en el servidor, nunca solo en la interfaz.

**Consecuencia:** el modelo de datos debe incluir `Rol`, `Permiso` y `RolPermiso`.

### D-005 — Reincidencia

Un sujeto es **reincidente** cuando tiene **3 o más casos válidos** registrados dentro de la misma empresa.

Para el MVP se consideran casos válidos:

- `CONFIRMADO`
- `CERRADO`

No se consideran:

- `DESCARTADO`
- `ANULADO`

La reincidencia se calcula dinámicamente. No se almacena como campo persistente.

**Supuesto del MVP:** si más adelante se decide contar también casos en investigación, se cambia la regla y sus pruebas, no el cálculo disperso en la interfaz.

### D-006 — Destinatario de una medida cautelar

Una medida cautelar puede tener dos destinatarios posibles:

1. **Persona natural:** una persona registrada como sujeto.
2. **Espacio físico:** una sucursal.

En el MVP cada medida tiene **exactamente un destinatario**:

- `tipo_alcance = PERSONA` → requiere `sujeto_id`, sin `sucursal_id`.
- `tipo_alcance = SUCURSAL` → requiere `sucursal_id`, sin `sujeto_id`.

**Alcance operativo:**

- Una medida sobre una persona aplica en todas las sucursales de la empresa.
- Una medida sobre una sucursal aplica solo a esa sucursal.

**Futuro:** una medida con alcance de empresa completa se podrá agregar después. No forma parte del MVP.

---

## 2. Glosario

| Término | Definición |
|---|---|
| **Empresa** | Organización dueña de los datos y de una o más sucursales. |
| **Sucursal** | Local físico donde ocurren los casos. |
| **Sujeto** | Persona involucrada en uno o más casos. |
| **Caso** | Evento o incidente registrado en una sucursal. |
| **Participante** | Sujeto vinculado a un caso con un rol: autor, cómplice, víctima, trabajador afectado o testigo. |
| **Medida cautelar** | Restricción o protección judicial asociada a una persona o a una sucursal. |
| **Alerta operativa** | Aviso derivado de una medida vigente o de una condición relevante. |
| **Reincidencia** | Condición calculada de un sujeto con 3 o más casos válidos. |
| **Caso válido** | Caso en estado `CONFIRMADO` o `CERRADO`. |
| **Auditoría** | Registro histórico e inmutable de acciones y accesos relevantes. |
| **Soft delete** | Marcar un registro como eliminado sin borrarlo físicamente. |

---

## 3. Matriz de roles y permisos

### 3.1 Roles

- **Guardia:** usuario operativo de consulta y alertas.
- **Supervisor:** coordina la operación y registra sujetos y casos.
- **Encargado de Seguridad:** administra la operación de seguridad de su sucursal.
- **Subgerente:** administración ampliada de la empresa.
- **Gerente:** acceso total y configuración de la empresa.

### 3.2 Matriz de acciones

| Acción | Guardia | Supervisor | Encargado | Subgerente | Gerente |
|---|---:|---:|---:|---:|---:|
| Consultar sujetos | ✅ | ✅ | ✅ | ✅ | ✅ |
| Ver ficha resumen | ✅ | ✅ | ✅ | ✅ | ✅ |
| Ver RUC/RIT y detalle judicial | ❌ | ❌ | ✅ | ✅ | ✅ |
| Crear sujetos | ❌ | ✅ | ✅ | ✅ | ✅ |
| Modificar sujetos | ❌ | ❌ | ✅ | ✅ | ✅ |
| Fusionar sujetos | ❌ | ❌ | ✅ | ✅ | ✅ |
| Crear casos | ❌ | ✅ | ✅ | ✅ | ✅ |
| Modificar casos | ❌ | ❌ | ✅ | ✅ | ✅ |
| Ver medidas cautelares | ✅ | ✅ | ✅ | ✅ | ✅ |
| Registrar medidas cautelares | ❌ | ❌ | ✅ | ✅ | ✅ |
| Descargar PDF de medidas | ❌ | ✅ | ✅ | ✅ | ✅ |
| Cargar documentos | ❌ | ✅ | ✅ | ✅ | ✅ |
| Descargar documentos autorizados | ❌ | ✅ | ✅ | ✅ | ✅ |
| Gestionar seguimiento jurídico | ❌ | ❌ | ✅ | ✅ | ✅ |
| Ver alertas operativas | ✅ | ✅ | ✅ | ✅ | ✅ |
| Ver reportes | ❌ | ✅ | ✅ | ✅ | ✅ |
| Ver auditoría | ❌ | ❌ | ✅ | ✅ | ✅ |
| Crear usuarios | ❌ | ❌ | ✅ | ✅ | ✅ |
| Modificar usuarios | ❌ | ❌ | ✅ | ✅ | ✅ |
| Desactivar usuarios | ❌ | ❌ | ❌ | ✅ | ✅ |
| Asignar roles | ❌ | ❌ | ❌ | ✅ | ✅ |
| Configurar empresa | ❌ | ❌ | ❌ | ❌ | ✅ |
| Eliminar lógicamente casos o sujetos | ❌ | ❌ | ✅ | ✅ | ✅ |

### 3.3 Alcance de las acciones

| Rol | Lectura | Creación y modificación | Usuarios |
|---|---|---|---|
| Guardia | Toda la empresa, con campos sensibles ocultos | Ninguna | Ninguno |
| Supervisor | Toda la empresa | Solo su sucursal | Ninguno |
| Encargado | Toda la empresa | Solo su sucursal | Solo su sucursal, sin asignar roles superiores |
| Subgerente | Toda la empresa | Toda la empresa | Toda la empresa |
| Gerente | Toda la empresa | Toda la empresa | Toda la empresa |

**Regla de lectura:** todos los roles autenticados pueden consultar el historial consolidado de un sujeto dentro de la empresa. Esto es necesario para detectar reincidencia entre sucursales.

**Regla de escritura:** un Supervisor o Encargado no puede modificar casos de otra sucursal. Subgerente y Gerente sí pueden.

### 3.4 Restricciones de campos

- El Guardia puede ver que existe una medida cautelar vigente, pero **no** puede ver RUC, RIT ni el detalle judicial completo.
- El Supervisor puede ver la existencia de la medida y descargar documentos autorizados, pero **no** el detalle judicial completo.
- Solo Encargado, Subgerente y Gerente pueden ver RUC/RIT y el detalle judicial.
- La restricción se aplica en el servidor. No basta con ocultar campos en la interfaz.
- Toda consulta o descarga de información sensible debe quedar auditada.

---

## 4. Reglas de negocio

### RN-001 — Aislamiento por empresa

Todos los datos operativos pertenecen a una empresa. Ninguna consulta puede devolver datos de otra empresa, aunque el usuario conozca el identificador.

**Verificación:** prueba de acceso entre empresas con IDs manipulados.

### RN-002 — Unicidad del sujeto

Un sujeto debe existir una sola vez dentro de una empresa. La unicidad se controla por documento de identidad principal.

**Verificación:** crear dos sujetos con el mismo documento en la misma empresa debe ser rechazado o advertido según el flujo definido.

### RN-003 — Búsqueda previa y advertencia de duplicados

Antes de crear un sujeto, el sistema busca coincidencias por documento, nombre completo y fecha de nacimiento.

- Si hay coincidencia, muestra una advertencia.
- La advertencia no bloquea automáticamente la creación.
- Un usuario autorizado decide si crear o vincular al sujeto existente.

**Verificación:** intentar crear un sujeto con datos similares a uno existente y comprobar la advertencia.

### RN-004 — Historial de identificaciones

Un sujeto puede tener múltiples documentos de identidad a lo largo del tiempo.

- Solo uno puede ser principal.
- Un documento provisional puede reemplazarse por uno definitivo sin perder el historial.
- Todo cambio de identidad queda auditado.

**Verificación:** actualizar un documento provisional y comprobar que el anterior se conserva.

### RN-005 — Caso asociado a una sucursal

Todo caso pertenece a una empresa y a una sucursal específica. Las demás sucursales de la misma empresa pueden consultarlo.

**Verificación:** crear un caso en la sucursal A y consultarlo desde la sucursal B de la misma empresa.

### RN-006 — Participantes de un caso

Un caso puede tener uno o más sujetos participantes. Cada participante tiene un rol:

- Autor.
- Cómplice.
- Víctima.
- Trabajador afectado.
- Testigo.

**Verificación:** crear un caso con dos participantes y roles distintos.

### RN-007 — Estados del caso

Estados permitidos:

- `REGISTRADO`
- `EN_INVESTIGACION`
- `CONFIRMADO`
- `CERRADO`
- `DESCARTADO`
- `ANULADO`

Transiciones permitidas para el MVP:

```text
REGISTRADO → EN_INVESTIGACION
REGISTRADO → CONFIRMADO
REGISTRADO → DESCARTADO
EN_INVESTIGACION → CONFIRMADO
EN_INVESTIGACION → DESCARTADO
CONFIRMADO → CERRADO
CONFIRMADO → ANULADO
CERRADO → ANULADO
```

No se permite modificar un caso `ANULADO`.

**Verificación:** intentar una transición inválida y comprobar que se rechaza.

### RN-008 — Cálculo de reincidencia

Un sujeto es reincidente si tiene 3 o más casos válidos en la misma empresa.

- Casos válidos: `CONFIRMADO` y `CERRADO`.
- Se calcula en el momento de la consulta.
- No se guarda como dato persistente.
- Se muestra en la ficha resumen.

**Verificación:** un sujeto con 2 casos válidos no es reincidente; con 3, sí.

### RN-009 — Destinatario de la medida cautelar

Una medida cautelar tiene exactamente un destinatario en el MVP:

- Una persona natural (`tipo_alcance = PERSONA`).
- Una sucursal (`tipo_alcance = SUCURSAL`).

No puede tener ambos ni ninguno.

**Verificación:** intentar crear una medida sin destinatario o con dos destinatarios y comprobar que se rechaza.

### RN-010 — Vigencia híbrida de la medida

La vigencia se calcula combinando estado y fechas:

- Si `estado = ANULADA`, no está vigente.
- Si `fecha_inicio` es futura, está programada, no vigente.
- Si `fecha_termino` existe y ya pasó, está vencida, no vigente.
- En cualquier otro caso, está vigente.

**Verificación:** probar medida futura, vigente, vencida y anulada.

### RN-011 — Alerta operativa

Una medida vigente genera una alerta operativa.

- Medida sobre persona: alerta al consultar a la persona, en cualquier sucursal de la empresa.
- Medida sobre sucursal: alerta en el contexto operativo de esa sucursal.
- La alerta indica que existe una medida, pero respeta las restricciones de campos por rol.

**Verificación:** consultar una persona con medida vigente y comprobar la alerta; hacerlo con un guardia y comprobar que no ve datos judiciales.

### RN-012 — Modificación de casos

Solo Encargado, Subgerente y Gerente pueden modificar casos.

- Supervisor y Guardia no pueden modificar.
- Encargado solo puede modificar casos de su sucursal.
- Subgerente y Gerente pueden modificar casos de toda la empresa.
- Todo cambio registra autor, fecha y detalle.

**Verificación:** intentar modificar un caso con cada rol y comprobar el resultado.

### RN-013 — Seguimiento jurídico

Solo Encargado, Subgerente y Gerente pueden gestionar seguimiento jurídico.

Incluye:

- Entrega de evidencia.
- Comunicación con Fiscalía.
- Recepción de medidas cautelares.
- Actualización de causas.

**Verificación:** un Supervisor no puede crear ni editar seguimientos jurídicos.

### RN-014 — Auditoría append-only

Toda acción relevante se registra en una tabla de auditoría que no puede modificarse ni eliminarse desde la aplicación.

Se audita:

- Creación y modificación de sujetos.
- Creación y modificación de casos.
- Registro y cambio de estado de medidas.
- Acceso y descarga de documentos sensibles.
- Cambios de usuarios y permisos.
- Inicios de sesión relevantes.

**Verificación:** intentar modificar o eliminar un registro de auditoría y comprobar que la base de datos lo impide.

### RN-015 — Eliminación lógica

No se permite el borrado físico de registros transaccionales.

- Se usa `deleted_at`, `deleted_by` y motivo.
- Los registros eliminados no aparecen en las consultas normales.
- La restauración, si existe, solo la realiza un rol autorizado y queda auditada.
- Las restricciones de unicidad deben ignorar registros eliminados.

**Verificación:** eliminar lógicamente un sujeto y comprobar que no aparece, pero que su historial de auditoría permanece.

### RN-016 — Documentos privados

Los documentos asociados a casos o medidas son privados.

- No se almacenan en carpetas públicas.
- El acceso requiere permiso y validación de empresa/sucursal.
- La descarga se realiza mediante URL firmada o endpoint autorizado.
- La descarga queda auditada.
- Se valida tipo, tamaño y contenido antes de almacenar.

**Verificación:** intentar descargar un documento sin permiso y comprobar que se deniega.

### RN-017 — Información judicial protegida

RUC, RIT y detalles judiciales completos solo son visibles para Encargado, Subgerente y Gerente.

- Guardia y Supervisor reciben alertas operativas sin esos datos.
- La restricción se aplica en el servidor.
- No se envían campos sensibles al cliente si el rol no puede verlos.

**Verificación:** inspeccionar la respuesta del servidor para un guardia y comprobar que no incluye campos judiciales.

### RN-018 — RBAC administrable

Los permisos no se hardcodean en el código.

- Un rol puede tener muchos permisos.
- Un permiso puede pertenecer a muchos roles.
- La asignación de roles se administra desde la base de datos.
- Cambiar un permiso no requiere recompilar la aplicación.

**Verificación:** crear un rol de prueba con un permiso y comprobar que la interfaz y el servidor lo respetan.

### RN-019 — Minimización y retención de datos

SIGED solo almacena los datos necesarios para la operación de seguridad.

- No se almacenan fotografías como atributo permanente del sujeto en el MVP.
- Las fotografías, si existen, se asocian a un caso y requieren validación legal.
- Se define un plazo de conservación y una política de eliminación.
- No se usan datos reales en desarrollo ni en pruebas.

**Verificación:** revisión de campos del modelo y prueba de que los datos de demo son sintéticos.

### RN-020 — Sin borrado físico de auditoría

La auditoría es histórica e inmutable.

- La aplicación no tiene endpoint para borrar auditoría.
- El usuario de base de datos de la aplicación no tiene `UPDATE` ni `DELETE` sobre la tabla de auditoría.
- Se recomienda un trigger que bloquee modificaciones.
- Los registros de auditoría incluyen actor, acción, entidad, identificador, fecha y detalle.

**Verificación:** prueba de base de datos con un usuario sin permisos de modificación.

---

## 5. Implicaciones para el modelo de datos

Estas definiciones se usarán en la Fase 1.

### 5.1 Entidades principales

- `Empresa`
- `Sucursal`
- `Usuario`
- `Rol`
- `Permiso`
- `RolPermiso`
- `UsuarioSucursal` (para futura asignación múltiple y guardias externos)
- `Sujeto`
- `DocumentoIdentidad`
- `Caso`
- `CasoSujeto`
- `Delito`
- `CasoDelito`
- `Documento`
- `MedidaCautelar`
- `SeguimientoCaso`
- `Auditoria`

### 5.2 Restricciones clave

- `Sujeto.empresa_id` obligatorio.
- `Caso.empresa_id` y `Caso.sucursal_id` obligatorios.
- `CasoSujeto` con `rol_participante`.
- `MedidaCautelar.tipo_alcance` con `PERSONA` o `SUCURSAL`.
- `MedidaCautelar` con exactamente un destinatario:
  - `PERSONA`: `sujeto_id` obligatorio, `sucursal_id` nulo.
  - `SUCURSAL`: `sucursal_id` obligatorio, `sujeto_id` nulo.
- `DocumentoIdentidad` con un solo principal por sujeto.
- `RolPermiso` como tabla intermedia.
- `Auditoria` sin `UPDATE` ni `DELETE` desde la aplicación.
- `deleted_at` en entidades transaccionales.
- Índices por empresa, sucursal, documento, fecha y estado.

### 5.3 Campos de auditoría

Toda entidad principal debe incluir:

- `created_at`
- `updated_at`
- `created_by`
- `updated_by`
- `deleted_at` (cuando aplique)
- `deleted_by` (cuando aplique)

---

## 6. Supuestos y pendientes

### Supuestos del MVP

- Una sola empresa, con varias sucursales.
- Reincidencia: 3 o más casos `CONFIRMADO` o `CERRADO`.
- Medida cautelar: persona o sucursal, no ambas.
- No se implementan medidas de alcance empresa completa.
- No se implementan guardias de empresas externas.
- No se implementan fotografías como atributo permanente.
- Los datos de desarrollo y demo son sintéticos.

### Pendientes

- **D-002:** definir autenticación (Auth.js o sesión propia).
- **D-003:** definir almacenamiento de documentos.
- **D-007:** definir despliegue.
- **D-008:** confirmar si la carga de documentos entra en el MVP.
- **D-009:** definir uso de datos reales en piloto.
- Revisión legal de datos personales, datos judiciales y fotografías.
- Validación de la matriz de permisos con usuarios reales.

---

## 7. Trazabilidad

| Regla | Se probará en |
|---|---|
| RN-001 | Fase 1 / Fase 2 |
| RN-002, RN-003, RN-004 | Fase 3 |
| RN-005, RN-006, RN-007, RN-012 | Fase 4 |
| RN-008 | Fase 3 |
| RN-009, RN-010, RN-011, RN-017 | Fase 5 |
| RN-013, RN-016 | Fase 6 |
| RN-014, RN-015, RN-018, RN-020 | Fase 7 / Fase 8 |
| RN-019 | Fase 8 / Fase 9 |

---

## 8. Historial

| Versión | Fecha | Cambio |
|---|---|---|
| 1.0 | 2026-10-30 | Unificación de reglas y decisiones D-001, D-004, D-005 y D-006 |
