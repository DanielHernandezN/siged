# ADR-003 — Una empresa con sucursales, `empresa_id` desde el inicio

- Estado: ✅ Aceptado
- Fecha: 2026-11-04 (formaliza D-001 resuelta en F0-T6)
- Decisión vinculada: D-001
- Fase que bloquea: Fase 1

## Contexto

Se discutía si SIGED debía ser multiempresa tipo SaaS desde el día uno o una sola empresa con sucursales. Un SaaS real exige aislamiento total, facturación y onboarding, fuera del alcance académico. Pero si no se deja el gancho, migrar después obliga a reescribir todo.

## Opciones consideradas

1. **SaaS multiempresa completo desde el MVP**
   - Pros: listo para vender a varios retails.
   - Contras: duplica el trabajo de permisos, auditoría y tests. Riesgo de no terminar.

2. **Una empresa con sucursales + `empresa_id` en todas las tablas de negocio**
   - Pros: simple hoy, migrable mañana. Todas las consultas filtran por empresa.
   - Contras: hay que ser disciplinado: cada query lleva filtro por empresa.

3. **Sin `empresa_id`, una sola empresa cableada**
   - Pros: menos columnas.
   - Contras: migrar a multiempresa después es reescribir el modelo. Rechazada.

## Decisión

Elegimos opción 2: **una empresa con sucursales, con `empresa_id` obligatorio desde el esquema inicial**.

En lenguaje simple: el edificio es de una empresa con varias tiendas, pero cada caja lleva la etiqueta de la empresa por si mañana administramos más edificios.

## Consecuencias

- Positivo: aislamiento por empresa testeable desde Fase 1 (test: empresa A no ve datos de empresa B).
- Negativo: cada tabla de negocio lleva `empresa_id` + índice + constraint; los seeds deben crear empresa y sucursales.
- Pendiente: aplicarlo en `schema.prisma` (F1-T4) y en helpers de autorización (F2-T5).
