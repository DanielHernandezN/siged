# SIGED - Reglas de Negocio v1.0

> ⚠️ **Documento histórico.** Las reglas vigentes y unificadas del MVP están en
> [`08_Reglas_Negocio_Unificadas.md`](./08_Reglas_Negocio_Unificadas.md).
> Si hay contradicción, prevalece el documento 08.

## 1. Propósito

Este documento define las reglas de negocio que rigen el funcionamiento de SIGED, con el fin de asegurar consistencia operativa, trazabilidad, control de accesos y cumplimiento de los procesos de seguridad y seguimiento jurídico del sistema.

---

## 2. Alcance

Las reglas descritas en este documento aplican a las funcionalidades del MVP de SIGED, incluyendo:

- Autenticación y autorización.
- Gestión de sujetos.
- Gestión de casos.
- Gestión documental.
- Medidas cautelares.
- Seguimiento jurídico.
- Auditoría y trazabilidad.

---

## 3. Actores del Sistema

### 3.1 Guardia

- Puede buscar sujetos.
- Puede visualizar alertas operativas.
- Puede consultar reincidencia.
- Puede ver si existe una medida cautelar vigente.
- No puede modificar casos.
- No puede visualizar RUC, RIT ni detalles judiciales completos.
- No puede gestionar seguimientos jurídicos.

### 3.2 Supervisor

- Puede crear sujetos.
- Puede crear casos.
- Puede consultar documentación autorizada.
- No puede modificar casos existentes.
- No puede gestionar seguimientos jurídicos.

### 3.3 Encargado de Seguridad

- Puede crear casos.
- Puede modificar casos.
- Puede gestionar seguimientos jurídicos.
- Puede gestionar documentación.
- Puede registrar medidas cautelares.
- Solo puede modificar casos de su propia sucursal.

### 3.4 Subgerente

- Tiene acceso administrativo ampliado.

### 3.5 Gerente

- Tiene acceso total.
- Puede administrar usuarios.

---

## 4. Reglas de Negocio

### Regla 1: Gestión de empresas y sucursales

Cada sujeto y caso debe pertenecer a una empresa y a una sucursal específica. Las sucursales de una misma empresa comparten la información registrada dentro de la organización.

### Regla 2: Unicidad del sujeto dentro de la empresa

Un sujeto debe existir una sola vez dentro de una empresa. Si un sujeto ya existe, el sistema debe permitir identificarlo y evitar duplicaciones innecesarias.

### Regla 3: Búsqueda previa antes de crear un sujeto

Antes de crear un sujeto nuevo, el sistema debe buscar coincidencias por documento de identidad, nombre completo y fecha de nacimiento. Si existe coincidencia, debe mostrar una advertencia, pero no bloquear la creación automáticamente.

### Regla 4: Fusión de sujetos

La fusión o consolidación de sujetos duplicados será exclusiva del Encargado de Seguridad, quien deberá validar la información antes de realizar la acción.

### Regla 5: Identificación provisional

Un sujeto puede registrarse inicialmente con un documento provisional, como DNI, pasaporte o documento provisorio. Posteriormente podrá actualizarse a RUN definitivo sin perder su historial asociado.

### Regla 6: Historial documental

Cada documento asociado a un sujeto o caso debe mantenerse con trazabilidad, incluyendo información de creación, responsable y estado del documento.

### Regla 7: Reincidencia

Un sujeto será considerado reincidente cuando tenga 3 o más casos registrados. La reincidencia no se almacenará como dato persistente, sino que se calculará dinámicamente en tiempo real.

### Regla 8: Ficha resumen obligatoria en búsquedas

La pantalla principal de búsqueda debe mostrar una ficha resumen del sujeto con los siguientes datos:

- Nombre completo.
- Documento.
- Edad.
- Casos totales.
- Último caso.
- Monto acumulado.
- Reincidencia.
- Medida cautelar vigente.

### Regla 9: Protección de información judicial

Los guardias no deben visualizar información judicial sensible, como RUC, RIT ni detalles judiciales completos. En su lugar, deben recibir alertas operativas generales que orienten la acción sin exponer datos reservados.

### Regla 10: Alertas operativas

Cuando exista una medida cautelar vigente o un proceso judicial asociado, el sistema debe generar una alerta operacional visible para el usuario autorizado correspondiente.

### Regla 11: Medidas cautelares por alcance

Una medida cautelar puede proteger a:

- Una persona específica.
- Una sucursal.
- Una empresa completa.

### Regla 12: Vigencia híbrida de medidas cautelares

La vigencia de una medida cautelar debe administrarse de forma híbrida, considerando:

- Fecha de término.
- Estado vigente administrado por el sistema.

### Regla 13: Casos asociados a sucursal

Todo caso debe registrarse bajo una sucursal específica y debe ser visible para las demás sucursales de la misma empresa, según el modelo de compartición interna.

### Regla 14: Modificación de casos

Los casos pueden ser creados por Supervisor o Encargado de Seguridad, pero solo el Encargado de Seguridad podrá modificarlos. La modificación debe registrar quién realizó el cambio y cuándo.

### Regla 15: Seguimiento jurídico

El seguimiento jurídico debe gestionarse únicamente por el Encargado de Seguridad, incluyendo acciones como entrega de evidencia, comunicación con Fiscalía, recepción de medidas cautelares y actualización de causas.

### Regla 16: Eliminación lógica de datos

No se permitirá el borrado físico de registros. Todos los datos sensibles o de carácter transaccional deben eliminarse mediante soft delete, preservando trazabilidad y cumplimiento auditivo.

### Regla 17: Auditoría permanente

Toda acción relevante del sistema debe registrarse en un historial de auditoría, incluyendo creación, actualización, eliminación lógica, acceso a documentos y cambios de estado.

### Regla 18: Control de acceso por roles

El acceso a información y funciones debe estar restringido según el rol del usuario. Un rol define qué acciones está autorizado a realizar y qué datos puede consultar.

---

## 5. Reglas Operativas Complementarias

- Cada caso debe poder asociarse a uno o más documentos relevantes.
- Los documentos pueden incluir actas, fotografías, boletas, resoluciones judiciales o medidas cautelares.
- El sistema debe permitir consultar la historia de un sujeto desde cualquier sucursal de la misma empresa.
- La información no debe compartirse entre empresas distintas.
- La trazabilidad debe ser suficiente para responder por quién, cuándo y qué se modificó.

---

## 6. Resultado Esperado

Con estas reglas de negocio, SIGED podrá operar de forma segura, consistente y escalable, facilitando la gestión de incidentes, el control de reincidencia, la administración de medidas cautelares y la protección de la información judicial dentro del contexto retail chileno.
