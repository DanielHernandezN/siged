# ADR-001 — Monolito modular Next.js + PostgreSQL + Prisma

- Estado: ✅ Aceptado
- Fecha: 2026-11-04
- Decisión vinculada: base para D-002, D-003, D-007
- Fase que bloquea: Fase 1 (modelo de datos)

## Contexto

SIGED necesita responder “¿quién es esta persona, qué historial tiene, tiene medida vigente y es reincidente?” en segundos, con permisos por rol y auditoría. El equipo es de una persona (proyecto académico) y el tiempo es limitado. Se necesita una base que compile, sea desplegable y no obligue a mantener dos proyectos separados.

Stack real instalado: Next.js `16.2.4`, React `19.2.4`, TypeScript `5`, Tailwind `4.3.3`, ESLint `9`.

## Opciones consideradas

1. **Monolito Next.js (App Router) + PostgreSQL + Prisma**
   - Pros: un solo repo, Server Components + Server Actions + Route Handlers, despliegue simple en Vercel, Prisma versiona el esquema.
   - Contras: si crece mucho, habrá que separar servicios después.

2. **Frontend Next.js + backend separado (Nest/Express/FastAPI)**
   - Pros: separación clara, escala por servicio.
   - Contras: dos despliegues, dos pipelines, sobrecarga para un MVP de una persona.

3. **SQLite / archivos locales como BD**
   - Pros: cero infraestructura.
   - Contras: sin concurrencia real, sin roles a nivel BD, migra igual a Postgres después. Falsa economía.

## Decisión

Elegimos opción 1: **monolito modular dentro de Next.js**, con PostgreSQL como motor relacional y Prisma como ORM.

En lenguaje simple: una sola app Next.js hace la web y el backend, guarda todo en PostgreSQL y habla con la BD solo vía Prisma con migraciones.

## Implementación (F1-T3, 2026-12-27)

- Prisma ORM **7.10.1**: `prisma`, `@prisma/client`, `@prisma/adapter-pg`, `pg` y `dotenv`. Prisma 7 exige un driver adapter y se configura en `prisma.config.ts` (F1-T4).
- Se descartó Prisma 8.0.1 por ahora: cambia a contracts/migrations con otra API y el plan está escrito sobre `schema.prisma` + `prisma migrate dev`.
- `overrides` (`effect 3.22.6`, `mysql2 3.27.0`) corrigen vulnerabilidades del CLI de Prisma 7 para dejar `npm audit` en 0; la aplicación no usa MySQL.
- PostgreSQL 19 local con dos roles: `siged_app` (runtime) y `siged_migrator` (migraciones), según ADR-005.

## Consecuencias

- Positivo: desarrollo rápido, `prisma migrate dev` reproduce la BD desde cero, auditoría y soft delete se modelan una vez.
- Negativo: archivos locales no sirven en serverless (ver ADR-004); la separación a servicios queda como trabajo futuro si el piloto lo pide.
- Pendiente: crear `schema.prisma`, primera migración y seed (Fase 1). Definir despliegue demo (D-007, Fase 8).
