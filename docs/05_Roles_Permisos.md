# SIGED - Roles y Permisos v1.0

> ⚠️ **Documento histórico.** La matriz vigente y unificada está en
> [`08_Reglas_Negocio_Unificadas.md`](./08_Reglas_Negocio_Unificadas.md).
> Si hay contradicción, prevalece el documento 08.

## Objetivo

Definir los niveles de acceso y permisos de los usuarios dentro de SIGED, garantizando que cada cargo pueda realizar únicamente las acciones correspondientes a sus funciones.

---

# Roles del Sistema

## Guardia

Usuario operativo encargado de la detección y registro inicial de eventos.

## Supervisor

Responsable de coordinar procedimientos y supervisar la operación diaria de seguridad.

## Encargado de Seguridad

Responsable de la administración operativa de seguridad de la sucursal.

## Subgerente

Responsable administrativo con acceso completo al sistema.

## Gerente

Responsable máximo de la sucursal con acceso total al sistema.

---

# Matriz de Permisos

| Acción | Guardia | Supervisor | Encargado Seguridad | Subgerente | Gerente |
|----------|----------|----------|----------|----------|----------|
| Buscar sujetos | ✅ | ✅ | ✅ | ✅ | ✅ |
| Crear sujetos | ✅ | ✅ | ✅ | ✅ | ✅ |
| Modificar sujetos | ❌ | ❌ | ✅ | ✅ | ✅ |
| Crear casos | ✅ | ✅ | ✅ | ✅ | ✅ |
| Modificar casos | ❌ | ❌ | ✅ | ✅ | ✅ |
| Ver medidas cautelares | ✅ | ✅ | ✅ | ✅ | ✅ |
| Descargar PDF medidas cautelares | ❌ | ✅ | ✅ | ✅ | ✅ |
| Crear usuarios | ❌ | ❌ | ✅ | ✅ | ✅ |
| Modificar usuarios | ❌ | ❌ | ✅ | ✅ | ✅ |
| Desactivar usuarios | ❌ | ❌ | ❌ | ✅ | ✅ |
| Ver reportes | ❌ | ✅ | ✅ | ✅ | ✅ |
| Ver auditoría | ❌ | ❌ | ✅ | ✅ | ✅ |

---

# Restricciones Generales

## Eliminación de Usuarios

No se permitirá la eliminación física de usuarios.

El sistema utilizará estados:

- Activo
- Inactivo
- Suspendido

Esto permitirá mantener la trazabilidad y auditoría histórica.

---

## Modificación de Casos

Solo podrán modificar casos:

- Encargado de Seguridad
- Subgerente
- Gerente

Toda modificación deberá quedar registrada en la auditoría del sistema.

---

## Modificación de Sujetos

Solo podrán modificar información de sujetos:

- Encargado de Seguridad
- Subgerente
- Gerente

Toda modificación deberá quedar registrada para efectos de trazabilidad.

---

## Consulta de Información

Toda sucursal perteneciente a una misma empresa podrá consultar el historial consolidado de sujetos registrados dentro de la organización.

Empresas distintas no compartirán información.

---

# Observaciones

Los permisos podrán ampliarse en futuras versiones del sistema mediante la incorporación de nuevos roles o permisos específicos.

La presente matriz corresponde a la versión MVP (Producto Mínimo Viable) de SIGED.