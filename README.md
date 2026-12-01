# SIGED

**Sistema de Gestión de Eventos Delictuales en Retail.**

Plataforma para centralizar el registro y la consulta de eventos delictuales en empresas de retail, con foco en la identificación de reincidencia, el seguimiento de medidas cautelares y la trazabilidad de la información.

> Proyecto académico y base de un posible piloto en retail. Actualmente se encuentra en la **Fase 0 — Orden y línea base** del plan de trabajo.

---

## Estado actual

| Área | Estado |
|---|---|
| Build de producción | ✅ Funciona |
| TypeScript | ✅ Sin errores |
| ESLint | ✅ Sin errores ni advertencias |
| Landing y login | ✅ UI inicial |
| Base de datos | ❌ Pendiente |
| Autenticación real | ❌ Pendiente |
| RBAC y permisos | ❌ Pendiente |
| Tests | ❌ Pendientes |
| CI | ✅ GitHub Actions (lint, tipos y build) |
| Dependencias | ⚠️ Revisar `npm audit` (1 crítica en Next.js) |

El login actual **no autentica**: solo captura los campos y evita el envío del formulario. La base de datos, la sesión y los permisos se implementarán en las siguientes fases.

---

## Requisitos

- Node.js **20.9.0 o superior**.
- npm.

Versión usada durante el desarrollo inicial: Node.js `v26.12.0`, npm `11.20.0`.

---

## Instalación y ejecución

```bash
npm install
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000).

### Scripts disponibles

```bash
npm run dev      # Servidor de desarrollo
npm run build    # Build de producción
npm run start    # Servir el build
npm run lint     # Análisis estático
npx tsc --noEmit # Verificación de tipos
```

---

## Estructura del proyecto

```text
siged/
├── app/                    # Rutas de Next.js (App Router)
│   ├── layout.tsx          # Layout raíz y metadata
│   ├── page.tsx            # Landing "/"
│   ├── globals.css         # Tailwind y variables globales
│   ├── login/              # Formulario de inicio de sesión
│   └── dashboard/          # Placeholder del panel principal
├── components/             # Componentes compartidos (aún por implementar)
├── constants/              # Constantes del proyecto
├── docs/                   # Documentación de negocio, diseño y plan de trabajo
├── public/                 # Assets estáticos
└── package.json
```

La estructura objetivo, con módulos por funcionalidad, se definirá en las fases de datos y autenticación.

---

## Documentación

El documento principal para retomar el trabajo es:

- [`docs/PLAN_DE_TRABAJO.md`](docs/PLAN_DE_TRABAJO.md) — fases, tareas, estado de pausa, decisiones pendientes y bitácora.

Documentos de negocio y diseño:

- [`docs/01_Vision_Proyectyo.md`](docs/01_Vision_Proyectyo.md)
- [`docs/02_analisis_negocio.md`](docs/02_analisis_negocio.md)
- [`docs/03_Reglas_Negocio.md`](docs/03_Reglas_Negocio.md)
- [`docs/04_Modelo_Datos_Conceptual.md`](docs/04_Modelo_Datos_Conceptual.md)
- [`docs/05_Roles_Permisos.md`](docs/05_Roles_Permisos.md)
- [`docs/06_Arquitectura.md`](docs/06_Arquitectura.md)
- [`docs/07_Decisiones_Tecnicas.md`](docs/07_Decisiones_Tecnicas.md)
- [`docs/08_Reglas_Negocio_Unificadas.md`](docs/08_Reglas_Negocio_Unificadas.md) — fuente de verdad vigente

`docs/PROYECTO_RUTA.md` y `docs/avance diario.md` fueron unificados en `PLAN_DE_TRABAJO.md` (v1.4, 2026-11-04) y eliminados para tener un solo documento de inicio.

---

## Idea central

> ¿Quién es esta persona, qué historial tiene en la empresa, tiene una medida cautelar vigente y es reincidente?

El MVP debe responder esa pregunta en segundos, con permisos por rol y trazabilidad completa.

---

## Próximos pasos

1. Revisar y actualizar las dependencias vulnerables (`npm audit`).
2. Definir el modelo de datos y la base PostgreSQL.
3. Implementar autenticación y RBAC.
4. Construir la primera rebanada vertical: búsqueda y ficha de sujeto.
5. Agregar tests y desplegar.

El detalle y el orden exacto están en `docs/PLAN_DE_TRABAJO.md`.
