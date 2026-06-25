# SIGED - Modelo de Datos Conceptual v0.1

## Estado

Documento en construcción.

Este documento representa el modelo conceptual derivado del análisis de negocio y de la definición de roles y permisos.

---

# Entidades Identificadas

## Organización

### EMPRESA

Representa la organización propietaria de una o más sucursales.

### SUCURSAL

Representa cada local físico perteneciente a una empresa.

---

## Seguridad

### USUARIO

Persona autorizada para acceder al sistema.

### ROL

Define las funciones y permisos de un usuario.

### PERMISO

Catálogo de permisos disponibles en el sistema.

### AUDITORIA

Registro histórico de acciones realizadas por los usuarios.

---

## Operación

### SUJETO

Persona involucrada en uno o más eventos registrados por la empresa.

### DOCUMENTO_IDENTIDAD

Permite asociar uno o varios documentos a un sujeto.

Ejemplos:

* RUN
* Documento extranjero
* Identificación provisoria

Un sujeto puede poseer múltiples documentos durante su ciclo de vida.

---

### CASO

Representa un evento o incidente registrado por una sucursal.

Ejemplos:

* Hurto
* Daños
* Amenazas
* Lesiones

Un sujeto puede tener múltiples casos.

---

### DELITO

Catálogo de delitos disponibles para clasificación.

---

### CASO_DELITO

Entidad intermedia que permite asociar uno o varios delitos a un caso.

Ejemplo:

Caso principal:

* Hurto

Delitos asociados:

* Amenazas
* Lesiones

---

### DOCUMENTO

Archivo asociado a un caso.

Ejemplos:

* Acta de entrega a Carabineros.
* Boleta de especies.
* Fotografías.
* Medidas cautelares.
* Resoluciones judiciales.

Todos los documentos pertenecen a un caso específico.

---

### MEDIDA_CAUTELAR

Restricción judicial asociada a un sujeto.

Puede aplicarse:

* A una sucursal específica.
* A toda la empresa.

---

# Relaciones Identificadas

EMPRESA
→ SUCURSAL

SUCURSAL
→ USUARIO

SUJETO
→ DOCUMENTO_IDENTIDAD

SUJETO
→ CASO

CASO
→ DOCUMENTO

CASO
→ DELITO (a través de CASO_DELITO)

SUJETO
→ MEDIDA_CAUTELAR

---

# Reglas de Negocio Derivadas

## Regla 13

Todo documento debe pertenecer a un caso específico.

No existirán documentos sueltos asociados directamente a un sujeto.

---

## Regla 14

Los documentos serán almacenados como archivos externos.

La base de datos almacenará únicamente:

* Nombre de archivo.
* Tipo de documento.
* Ruta de almacenamiento.
* Fecha de carga.
* Usuario que realizó la carga.

---

# Diseño de Consulta de Sujetos

La ficha de un sujeto deberá presentar información agrupada por casos.

Ejemplo:

Juan Pérez

Caso Villarrica

* Acta
* Boleta
* Fotografías

Caso Temuco

* Acta
* Fotografías

Caso Pucón

* Medida cautelar
* Resolución judicial

Este enfoque facilita el seguimiento cronológico y operacional de los antecedentes.

---

# Próximos Pasos

Pendiente:

* Definir atributos de cada entidad.
* Definir cardinalidades.
* Construir diagrama conceptual definitivo.
* Preparar modelo lógico para PostgreSQL.

## RN-15

La auditoría será permanente y no podrá ser modificada ni eliminada por usuarios operativos.

Toda acción registrada deberá mantenerse disponible para revisión histórica.

---

## RN-16

El sistema permitirá registrar trabajadores afectados dentro de un procedimiento.

Los trabajadores afectados podrán corresponder a:

- Guardias.
- Supervisores.
- Encargados de Seguridad.
- Otros trabajadores autorizados.

La afectación podrá clasificarse como:

- Amenazas.
- Lesiones.
- Agresión verbal.
- Agresión física.
- Daños.
- Otros.

---

## RN-17

El sistema permitirá registrar el monto económico asociado a cada caso.

Esta información permitirá calcular:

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
