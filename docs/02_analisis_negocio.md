# SIGED - Análisis de Negocio v1.0

## Descripción General

SIGED (Sistema de Gestión de Eventos Delictuales) es una plataforma orientada al sector retail para registrar, consultar y analizar información relacionada con sujetos involucrados en eventos delictuales, medidas cautelares y reincidencia, permitiendo una gestión centralizada para múltiples sucursales de una misma empresa.

---

## Objetivo Principal

Proporcionar a supervisores, guardias, encargados de seguridad y gerentes una herramienta que permita acceder rápidamente al historial de un sujeto, detectar reincidencia, consultar medidas cautelares vigentes y apoyar la toma de decisiones operativas.

---

## Estructura Organizacional

EMPRESA
└── SUCURSAL

Una empresa puede poseer múltiples sucursales.

Las sucursales comparten la información de sujetos y casos registrados dentro de la misma empresa.

---

## Usuarios del Sistema

* Gerente
* Subgerente
* Encargado de Seguridad
* Supervisor
* Guardia

Cada usuario posee permisos definidos según su rol.

---

## Entidades Principales

### Empresa

Representa la organización propietaria de una o más sucursales.

### Sucursal

Representa cada local físico perteneciente a una empresa.

### Usuario

Persona autorizada para acceder al sistema.

### Rol

Define los permisos y acciones permitidas.

### Sujeto

Persona involucrada en uno o más eventos registrados.

### Caso

Evento asociado a un sujeto.

### Delito

Catálogo de tipos de delitos registrados por el sistema.

### Medida Cautelar

Restricción judicial asociada a un sujeto.

---

## Reglas de Negocio

### Regla 1

Un sujeto debe existir una sola vez dentro de una empresa.

### Regla 2

Antes de crear un sujeto, el sistema debe verificar si ya existe mediante documento de identidad.

### Regla 3

Un sujeto puede tener múltiples casos.

### Regla 4

Cada caso pertenece a una única sucursal.

### Regla 5

Una medida cautelar puede aplicarse:

* A una sucursal específica.
* A toda la empresa.

### Regla 6

Una medida cautelar vigente debe generar una alerta operacional.

### Regla 7

La alerta debe permitir acceder a la documentación asociada.

### Regla 8

Un sujeto puede iniciar con identificación provisoria.

### Regla 9

La identificación puede actualizarse posteriormente mediante usuarios autorizados.

### Regla 10

Toda modificación de identidad debe quedar registrada para auditoría.

### Regla 11

Todas las sucursales de una misma empresa pueden consultar el historial consolidado de un sujeto.

### Regla 12

Empresas distintas no comparten información entre sí.

---

## Comportamiento Esperado de la Consulta

Al buscar un sujeto, el sistema debe mostrar un resumen operacional:

* Nombre completo.
* Mayor o menor de edad.
* Último caso registrado.
* Última sucursal.
* Existencia de medida cautelar vigente.
* Condición de reincidencia.
* Cantidad total de casos.

---

## Objetivo Operacional

Permitir que el personal de seguridad obtenga información crítica en segundos para apoyar la toma de decisiones y el seguimiento de eventos delictuales.
