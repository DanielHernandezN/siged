# SIGED — Ruta del Proyecto (Documento Histórico)

> ⚠️ **Este documento quedó como registro histórico de la primera sesión.**
> La ruta vigente, el estado de pausa y la bitácora actual están en
> [`PLAN_DE_TRABAJO.md`](./PLAN_DE_TRABAJO.md). Lee ese archivo primero.
>
> **Última actualización de este documento histórico**: 2026-10-19

---

## 1. ¿Qué es SIGED?

**SIGED — Sistema de Gestión de Eventos Delictuales en Retail.**

Plataforma centralizada para registrar, consultar y seguir eventos delictuales (hurtos, robos, daños, lesiones, amenazas, incumplimientos de medidas cautelares) ocurridos en empresas de retail. Su valor principal es **centralizar información dispersa** para detectar **sujetos reincidentes** entre sucursales, gestionar **medidas cautelares** y apoyar la toma de decisiones de los equipos de seguridad.

- **Tipo**: Proyecto académico (Técnico en Programación), basado en necesidades reales del retail en Chile.
- **Fase actual**: Análisis y Diseño Funcional (documentada) + inicio de maquetación UI (código base).
- **Próxima fase**: Definición/implementación de roles y permisos (RBAC).

---

## 2. Stack Tecnológico

| Capa | Tecnología | Estado |
|------|-----------|--------|
| Framework | **Next.js 16.2.4** (App Router + Turbopack) | ✅ Activo |
| Lenguaje | **TypeScript 5** | ✅ Activo |
| UI | **React 19.2.4** | ✅ Activo |
| Estilos | **Tailwind CSS 4** (vía `@tailwindcss/postcss`) | ✅ Activo |
| Base de datos | **PostgreSQL** | ⬜ Decidida, no implementada |
| ORM | **Prisma** | ⬜ Decidido, no implementado |
| Auth | Usuario/contraseña + RBAC | ⬜ Decidida, no implementada |
| Formato | ESLint 9 + eslint-config-next | ✅ Activo |

---

## 3. Puntos de Entrada

| Archivo | Función |
|---------|---------|
| `app/layout.tsx` | **Root layout**. Envuelve toda la app. Carga fuentes Geist (sans/mono) y `globals.css`. |
| `app/page.tsx` | **Ruta `/`** (landing). Muestra bienvenida y botón "Ingresar" → `/login`. |
| `app/login/page.tsx` | **Ruta `/login`**. Formulario de usuario/contraseña (aún sin lógica real). |
| `app/Dashboard/page.tsx` | **Ruta `/Dashboard`**. Placeholder (`<h1>Dashboard SIGED</h1>`). |

**Comando de arranque**: `npm run dev` → [http://localhost:3000](http://localhost:3000)

---

## 4. Estructura del Proyecto

```
siged/
├── app/                    # App Router (rutas de Next.js)
│   ├── layout.tsx          # Root layout (fuentes + globals.css)
│   ├── page.tsx            # Landing "/" con link a /login
│   ├── globals.css         # Tailwind + variables de color/fuente
│   ├── favicon.ico
│   ├── login/
│   │   └── page.tsx        # Formulario de login (useState, sin auth real)
│   └── Dashboard/
│       ├── layout.tsx      # ⚠️ VACÍO (rompe la ruta)
│       └── page.tsx        # Placeholder "Dashboard SIGED"
│
├── components/             # ⚠️ TODOS VACÍOS (0 bytes) — aún sin implementar
│   ├── Button.tsx
│   ├── DashboardLayout.tsx
│   ├── Footer.tsx
│   ├── Header.tsx
│   └── Sidebar.tsx
│
├── constants/
│   └── menu.ts             # ⚠️ VACÍO — probablemente irá el menú del Sidebar
│
├── public/                 # Assets estáticos
│   └── logo-siged.jpeg     # Logo usado en login
│
├── docs/                   # 📚 Documentación de negocio y diseño (COMPLETA)
│   ├── 01_Vision_Proyectyo.md
│   ├── 02_analisis_negocio.md
│   ├── 03_Reglas_Negocio.md
│   ├── 04_Modelo_Datos_Conceptual.md
│   ├── 05_Roles_Permisos.md
│   ├── 06_Arquitectura.md
│   ├── 07_Decisiones_Tecnicas.md
│   ├── avance diario.md
│   └── PROYECTO_RUTA.md    # ← Este archivo
│
├── package.json
├── next.config.ts          # Habilita Turbopack con root = process.cwd()
├── tsconfig.json
└── eslint.config.mjs
```

---

## 5. Ruta Funcional (Inicio → Fin)

### Flujo actual implementado (UI base)
```
1. Usuario abre "/"
2. app/page.tsx renderiza landing + botón "Ingresar"
3. Click → Link href="/login"
4. app/login/page.tsx renderiza formulario (usuario/contraseña)
5. Submit → handler `ingresar` ejecuta event.preventDefault()  ← (AHORA TERMINA AQUÍ, sin auth real)
```

### Flujo objetivo (según docs/06_Arquitectura.md)
```
1. Usuario inicia sesión (/login)
2. Sistema valida credenciales + rol
3. Accede a vista protegida (/Dashboard)
4. Solicitud llega a Route Handler / Server Action
5. Backend valida permisos y ejecuta operación
6. Consulta/actualiza PostgreSQL vía Prisma
7. Registra eventos en tabla de auditoría (append-only)
8. Devuelve respuesta al usuario
```

---

## 6. Estado Actual (Inventario Honesto)

### ✅ Funcionando
- Landing page `/` con link a login.
- Formulario de login `/login` con manejo de `useState` (usuario, contraseña) y `preventDefault`.
- Root layout con fuentes y Tailwind configurados.
- Documentación de negocio **completa y detallada** (8 documentos).

### ⚠️ Pendiente / Rotos
- **`app/Dashboard/layout.tsx` está VACÍO (0 bytes)** → Un layout vacío devuelve `undefined` y **rompe la ruta `/Dashboard`**. Debe importar y usar `DashboardLayout`.
- **Todos los componentes compartidos están VACÍOS** (`Button`, `DashboardLayout`, `Footer`, `Header`, `Sidebar`). No hay ninguna UI reutilizable construida aún.
- **`constants/menu.ts` vacío** → sin estructura de menú definida.
- **Login sin autenticación real**: no valida contra backend, no redirige, no crea sesión.
- **Sin base de datos**: no existe carpeta `prisma/`, ni `schema.prisma`, ni `.env`.
- **Sin middleware**: no hay protección de rutas.
- **Sin API**: no hay `app/api/` ni Server Actions.
- `app/layout.tsx` aún tiene metadata por defecto (`title: "Create Next App"`, `lang="en"`).

### 🔍 Observación técnica
En `app/page.tsx` existe una función `ingresar()` declarada pero sin uso (código muerto); el link real se hace con `<Link href="/login">`.

---

## 7. Sugerencias / Próximos Pasos Recomendados

### Corto plazo (orden sugerido)
1. **Arreglar `app/Dashboard/layout.tsx`** → importar `DashboardLayout` y envolver `{children}`. (Corrige la ruta rota.)
2. **Implementar `components/DashboardLayout.tsx`** componiendo `Header` + `Sidebar` + `Footer` + contenido.
3. **Implementar `constants/menu.ts`** con los elementos del `Sidebar` (basados en los módulos de `06_Arquitectura.md`).
4. **Completar metadata del root layout** (`title: "SIGED"`, `lang="es"`, descripción real).
5. **Limpiar código muerto**: eliminar `ingresar()` no usada en `app/page.tsx`.

### Mediano plazo
6. **Configurar base de datos**: crear `prisma/schema.prisma` desde `04_Modelo_Datos_Conceptual.md`, generar `.env`, conectar PostgreSQL.
7. **Implementar autenticación real**: integrar login con backend (Server Action o Route Handler) + sesión.
8. **Protección de rutas**: crear `middleware.ts` para resguardar `/Dashboard`.
9. **Modelar roles y permisos (RBAC)** siguiendo `05_Roles_Permisos.md`.
10. **Tabla de auditoría** (append-only) y soft delete, tal como exigen las decisiones técnicas.

---

## 8. Para Retomar el Trabajo (Checklist Rápido)

**Lee esto primero y tendrás el contexto completo:**

1. **Estado**: UI base lista (landing + login). **Sin auth, sin BD, sin componentes.**
2. **Lo más urgente**: `app/Dashboard/layout.tsx` está vacío y rompe esa ruta.
3. **Arquitectura decidida**: Next.js fullstack + PostgreSQL + Prisma + RBAC + auditoría + soft delete.
4. **Documentación**: los `docs/0x_*.md` son la fuente de verdad del negocio y diseño.
5. **Comando**: `npm run dev` para probar.
6. **Siguiente objetivo concreto**: implementar componentes de layout (Header/Sidebar/Footer/DashboardLayout) y conectarlos en `/Dashboard`.

---

## 9. Registro de Avance (Bitácora)

> Agregar una entrada por sesión de trabajo.

### 2026-10-19 — Análisis inicial y creación de ruta
- Se revisó la estructura completa del proyecto (código + documentación).
- Se confirmaron 6 archivos en estado vacío (0 bytes): 5 componentes, `menu.ts` y `Dashboard/layout.tsx`.
- Se identificó la ruta `/Dashboard` como rota por layout vacío.
- Se creó este documento (`docs/PROYECTO_RUTA.md`) como punto de partida para futuras sesiones.
