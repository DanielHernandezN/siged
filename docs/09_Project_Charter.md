# SIGED — Project Charter v1.0

> **Última actualización:** 2026-10-31
> **Fase:** Fase 0 — Orden y línea base
> **Fuente de verdad de reglas:** `docs/08_Reglas_Negocio_Unificadas.md`
> **Plan vigente:** `docs/PLAN_DE_TRABAJO.md`

---

## 1. Problema

Los eventos delictuales de una empresa retail (hurtos, robos, daños, lesiones, amenazas, incumplimientos de medidas) están dispersos entre sucursales, correos, documentos físicos y archivos locales. Esto impide responder en segundos si una persona es reincidente o tiene una medida cautelar vigente, y obliga a decisiones operativas sin antecedentes consolidados.

## 2. Usuarios

Guardia, Supervisor, Encargado de Seguridad, Subgerente y Gerente de una misma empresa con sucursales. Todos consultan el historial consolidado; la creación y modificación se limita por rol y sucursal (ver documento 08).

## 3. Objetivo

> Centralizar el historial de eventos delictuales para responder: "¿Quién es esta persona, qué historial tiene en la empresa, tiene una medida cautelar vigente y es reincidente?", con permisos por rol y trazabilidad completa.

## 4. Alcance del MVP (imprescindible)

Login real con sesión, RBAC con alcance por sucursal/empresa validado en servidor, gestión de empresa/sucursal, sujetos con búsqueda y ficha resumen, casos con participantes, cálculo dinámico de reincidencia (3+ casos `CONFIRMADO` o `CERRADO`), medidas cautelares con vigencia híbrida y alertas, auditoría append-only, soft delete, tests y CI.

Deseable si alcanza el tiempo: carga de documentos privados, reportes básicos, administración de usuarios, vista de auditoría, recuperación de contraseña.

## 5. Fuera del alcance

Guardias de empresas externas, multiempresa tipo SaaS, integración judicial, OCR, IA, reconocimiento facial, app móvil y analítica avanzada. Sin fotos permanentes del sujeto ni datos reales en desarrollo sin acuerdo y revisión legal.

## 6. Métricas de éxito

- Buscar un sujeto y ver su ficha (edad, casos, última sucursal, reincidencia, medida vigente) en menos de 10 segundos.
- 100% de creaciones y modificaciones de sujetos, casos y medidas quedan auditadas.
- 0 accesos entre empresas y 0 accesos a rutas prohibidas por URL en pruebas de autorización.
- Una medida vencida o anulada nunca aparece como vigente; una vigente siempre genera alerta.
- Build, typecheck, lint y CI en verde; reglas críticas (aislamiento, reincidencia, vigencia, RBAC) cubiertas por tests.

## 7. Supuestos y restricciones

Una empresa con sucursales (`empresa_id` desde Fase 1); reincidencia calculada, no almacenada; medida con exactamente un destinatario (persona o sucursal); validación con Zod en servidor; Server Components por defecto; sin secretos ni datos reales en el repositorio. Recorte: primero caen reportes y documentos; nunca se recorta seguridad, permisos ni auditoría.

---

## Historial

| Versión | Fecha | Cambio |
|---|---|---|
| 1.0 | 2026-10-31 | Creación desde F0-T7; alineado con documentos 01 y 08 y el plan de trabajo |
