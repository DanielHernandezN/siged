# ADRs — Registro de Decisiones de Arquitectura

> Fuente de verdad de decisiones técnicas. Cada ADR sigue: contexto → opciones → decisión → consecuencias.

## Índice

| ADR | Título | Estado | Vinculado a |
|---|---|---|---|
| [001](./001-stack-monolito.md) | Monolito modular Next.js + PostgreSQL + Prisma | ✅ Aceptado | Docs 06, 07 |
| [002](./002-autenticacion.md) | Autenticación: propia con Argon2id vs Auth.js | 🟡 Propuesto | D-002, cierra en F2-T1 |
| [003](./003-multitenancy-empresa.md) | Una empresa con sucursales, `empresa_id` desde el inicio | ✅ Aceptado | D-001 |
| [004](./004-almacenamiento-documentos.md) | Documentos: metadata en BD + storage privado | 🟡 Propuesto | D-003, D-008, cierra en F6-T1 |
| [005](./005-identificadores-timestamps-soft-delete-auditoria.md) | Identificadores UUID v7, fechas UTC, borrado lógico y auditoría append-only | ✅ Aceptado | F1-T2 (RN-014, RN-015, RN-020) |

## Estados

- 🟡 Propuesto: en evaluación, no bloquea Fase 0.
- ✅ Aceptado: vigente, solo se cambia con nuevo ADR.
- ❌ Rechazado / 🔄 Reemplazado: se conserva por historia.

## Cómo crear un ADR nuevo

1. Copiar la plantilla de abajo.
2. Numerar `005-nombre-corto.md`.
3. Agregar fila a esta tabla.
4. Referenciarlo en `PLAN_DE_TRABAJO.md` si cierra una D-XXX.

## Plantilla

```markdown
# ADR-XXX — Título

- Estado: Propuesto | Aceptado | Rechazado | Reemplazado
- Fecha: AAAA-MM-DD
- Decisión vinculada: D-XXX (o ninguna)
- Fase que bloquea: Fase X

## Contexto
Qué problema resolvemos y qué restricciones hay.

## Opciones consideradas
1. Opción A — pros / contras
2. Opción B — pros / contras

## Decisión
Qué elegimos y por qué, en lenguaje simple.

## Consecuencias
Qué ganamos, qué perdemos, qué queda pendiente.
```
