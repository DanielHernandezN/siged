# SIGED - Modelo de Datos Conceptual v1.0

> **Nota:** este documento es conceptual. Las reglas vigentes del MVP están en
> [`08_Reglas_Negocio_Unificadas.md`](./08_Reglas_Negocio_Unificadas.md).
> El modelo lógico vigente está en [`10_Modelo_Logico.md`](./10_Modelo_Logico.md) (F1-T1, 2026-12-21);
> donde este documento y el modelo lógico difieran, prevalece el modelo lógico.

## Estado

Documento consolidado para la etapa de análisis y diseño previo al desarrollo del MVP.

Este modelo representa la estructura conceptual de negocio que soportará la gestión de sujetos, casos, documentos, medidas cautelares, seguimiento jurídico y auditoría.

---

## 1. Objetivo del Modelo

Definir las entidades, atributos principales y relaciones de negocio necesarias para construir el modelo lógico de base de datos de SIGED.

---

## 2. Entidades Principales

### 2.1 Empresa

Representa la organización propietaria de una o más sucursales.

Atributos sugeridos:
- id
- nombre
- rut
- estado
- fecha_creacion

### 2.2 Sucursal

Representa cada local físico perteneciente a una empresa.

Atributos sugeridos:
- id
- empresa_id
- nombre
- codigo
- direccion
- estado
- fecha_creacion

### 2.3 Usuario

Persona autorizada para acceder al sistema.

Atributos sugeridos:
- id
- nombre
- apellido
- email
- username
- password_hash
- rol_id
- sucursal_id
- estado
- fecha_creacion

### 2.4 Rol

Define las funciones y permisos asociados al usuario.

Atributos sugeridos:
- id
- nombre
- descripcion
- estado

### 2.5 Permiso

Catálogo de permisos disponibles para controlar accesos.

Atributos sugeridos:
- id
- nombre
- codigo
- descripcion

### 2.6 Sujeto

Persona involucrada en incidentes o procedimientos registrados por una empresa.

Atributos sugeridos:
- id
- empresa_id
- nombres
- apellidos
- fecha_nacimiento
- genero
- nacionalidad
- estado_civil
- estado
- fecha_creacion

### 2.7 DocumentoIdentidad

Permite mantener el historial documental de un sujeto.

Atributos sugeridos:
- id
- sujeto_id
- tipo_documento
- numero_documento
- es_principal
- fecha_emision
- estado

### 2.8 Caso

Representa un evento o incidente registrado en una sucursal.

Atributos sugeridos:
- id
- empresa_id
- sucursal_id
- sujeto_id
- usuario_responsable_id
- fecha_registro
- descripcion
- tipo_evento
- monto_estimado
- estado
- observaciones

### 2.9 Delito

Catálogo de tipos de delitos o hechos relevantes.

Atributos sugeridos:
- id
- nombre
- descripcion
- estado

### 2.10 CasoDelito

Entidad intermedia que permite asociar uno o varios delitos a un caso.

Atributos sugeridos:
- id
- caso_id
- delito_id
- observacion

### 2.11 Documento

Archivo asociado a un caso.

Atributos sugeridos:
- id
- caso_id
- usuario_carga_id
- tipo_documento
- nombre_archivo
- ruta_archivo
- tamano_bytes
- fecha_carga
- estado

### 2.12 MedidaCautelar

Restricción o protección aplicada a un sujeto, sucursal o empresa.

Atributos sugeridos:
- id
- empresa_id
- sucursal_id
- sujeto_id
- usuario_registro_id
- tipo_alcance
- descripcion
- fecha_inicio
- fecha_termino
- estado
- vigente

### 2.13 SeguimientoCaso

Historial jurídico y administrativo asociado a un caso.

Atributos sugeridos:
- id
- caso_id
- usuario_id
- fecha
- tipo_seguimiento
- descripcion
- estado

### 2.14 Auditoria

Registro histórico de acciones realizadas por el sistema y los usuarios.

Atributos sugeridos:
- id
- usuario_id
- entidad
- accion
- detalle
- fecha_registro
- ip_origen

---

## 3. Relaciones Principales

- Una Empresa tiene muchas Sucursales.
- Una Sucursal tiene muchos Usuarios y muchos Casos.
- Un Usuario tiene un Rol.
- Un Rol puede tener muchos Permisos.
- Una Empresa tiene muchos Sujetos y muchos Casos.
- Un Sujeto tiene muchos Documentos de Identidad y muchos Casos.
- Un Caso tiene uno o muchos Documentos.
- Un Caso puede tener uno o muchos Delitos a través de CasoDelito.
- Un Sujeto puede tener muchas Medidas Cautelares.
- Un Caso puede tener muchos Seguimientos Caso.
- Toda acción relevante debe quedar registrada en Auditoria.

---

## 4. Cardinalidades Sugeridas

- Empresa 1 -> N Sucursal
- Empresa 1 -> N Sujeto
- Empresa 1 -> N Caso
- Sucursal 1 -> N Caso
- Sucursal 1 -> N Usuario
- Sujeto 1 -> N DocumentoIdentidad
- Sujeto 1 -> N Caso
- Caso 1 -> N Documento
- Caso 1 -> N CasoDelito
- Delito 1 -> N CasoDelito
- Sujeto 1 -> N MedidaCautelar
- Caso 1 -> N SeguimientoCaso

---

## 5. Reglas de Negocio Derivadas del Modelo

### RN-15

La auditoría será permanente y no podrá ser modificada ni eliminada por usuarios operativos.

### RN-16

El sistema permitirá registrar trabajadores afectados dentro de un procedimiento.

### RN-17

El sistema permitirá registrar el monto económico asociado a cada caso.

### RN-18

Los documentos serán almacenados como archivos externos, mientras que la base de datos conservará su metadata y trazabilidad.

---

## 6. Diseño de Consulta de Sujetos

La ficha de un sujeto deberá organizar la información por casos y documentos asociados.

Ejemplo:

- Caso Villarrica
  - Acta
  - Boleta
  - Fotografías
- Caso Temuco
  - Acta
  - Fotografías
- Caso Pucón
  - Medida cautelar
  - Resolución judicial

Este enfoque facilita la consulta operativa, la revisión histórica y la trazabilidad del sujeto.

---

## 7. Próximos Pasos

El siguiente paso será convertir este modelo conceptual en un modelo lógico para PostgreSQL, incluyendo tablas, columnas, tipos de datos, índices y restricciones.


- Monto total afectado por sujeto.
- Monto total afectado por sucursal.
- Monto total afectado por empresa.
- Historial económico asociado a reincidencia.

---

## RN-18

SIGED deberá mantener trazabilidad histórica de las identificaciones asociadas a un sujeto.

Cuando un sujeto inicialmente registrado con identificación provisoria obtenga una identificación definitiva, el sistema deberá permitir la actualización sin perder el historial previo.

Ejemplos:

- RUN definitivo.
- Pasaporte.
- DNI extranjero.
- Documento provisorio.

---

## RN-19

Los guardias pertenecientes a empresas de seguridad externas podrán registrar procedimientos únicamente en las sucursales donde mantengan autorización vigente.

La información registrada será compartida con los responsables de seguridad de la empresa propietaria de la sucursal.

---

## RN-20

SIGED implementará un modelo de control de acceso basado en Roles y Permisos (RBAC).

Las autorizaciones no estarán definidas directamente en el código.

El sistema deberá mantener:

- ROL
- PERMISO
- ROL_PERMISO

Cada rol podrá poseer múltiples permisos.

Cada permiso podrá ser asignado a múltiples roles.

La administración de permisos permitirá adaptar el sistema a futuras necesidades sin modificar la estructura principal de la aplicación.


## Observación Pendiente

La incorporación de una fotografía principal del sujeto como atributo permanente del sistema queda pendiente de validación jurídica.

Se deberá consultar con asesoría legal respecto a:

* Almacenamiento de imágenes de personas.
* Tratamiento de datos personales.
* Plazos de conservación.
* Finalidad del tratamiento.
* Restricciones de acceso.

Mientras no exista validación jurídica, las fotografías podrán ser almacenadas únicamente como documentos asociados a un caso específico.
