# ADR-002 — Autenticación: propia educativa vs Auth.js

- Estado: 🟡 Propuesto (se cierra en F2-T1)
- Fecha: 2026-11-04
- Decisión vinculada: D-002
- Fase que bloquea: Fase 2

## Contexto

Sin login real no hay sistema seguro. Hoy el login solo hace `preventDefault`, no hay sesión, ni hash, ni protección de rutas. La regla de negocio más importante es RBAC con validación en el servidor. Hay que decidir cómo hacer auth sin introducir vulnerabilidades ni frenar el aprendizaje.

## Opciones consideradas

1. **Auth.js (NextAuth v5) con credenciales + adaptador Prisma**
   - Pros: sesiones, cookies y CSRF ya resueltos, menos código propio que auditar.
   - Contras: capa de abstracción que el estudiante debe aprender igual; personalizar RBAC fino y auditoría requiere entender sus callbacks.

2. **Implementación propia: cookies `httpOnly` + hash Argon2id + tabla sesión**
   - Pros: se aprenden fundamentos (hash, sesión, cookie, RBAC server-side). Control total para auditoría y alcance por sucursal/empresa.
   - Contras: más superficie de error (hay que hacerlo bien: Argon2id, rotación de sesión, cierre, rate-limit de login).

3. **Proveedor externo (Clerk, Supabase Auth, etc.)**
   - Pros: rápido.
   - Contras: dependencia externa, datos personales fuera del control del proyecto, no alinea con objetivo académico. Rechazada para el MVP.

## Decisión (propuesta)

Propuesta: **empezar con opción 2 (propia) en Fase 2**, con condiciones estrictas:

- Hash con **Argon2id** (nunca texto plano ni SHA simple).
- Sesión en cookie `httpOnly`, `Secure`, `SameSite=Lax`, con expiración y revocación.
- Toda autorización **server-side** (Server Components, Server Actions y Route Handlers); el middleware solo redirige, no autoriza.
- Auditoría de login/logout e intentos fallidos.
- Si la revisión de seguridad de Fase 8 detecta riesgo no mitigable, migrar a Auth.js con un nuevo ADR.

En lenguaje simple: el usuario entra con usuario y contraseña, guardamos la contraseña como un código irreversible y le damos una pulsera (cookie) que el servidor revisa en cada puerta.

## Consecuencias

- Positivo: aprendizaje completo, RBAC y auditoría a medida.
- Negativo: obliga a tests de auth, IDOR y permisos en Fase 2 y revisión en Fase 8.
- Pendiente: cerrar D-002 en F2-T1 con prueba de concepto y ADR definitivo.
