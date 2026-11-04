# ADR-004 — Documentos: metadata en BD + storage privado

- Estado: 🟡 Propuesto (se cierra en F6-T1)
- Fecha: 2026-11-04
- Decisión vinculada: D-003, D-008
- Fase que bloquea: Fase 6 (opcional según plazo)

## Contexto

Los casos pueden llevar archivos (denuncias, fotos, resoluciones). Guardar binarios en Postgres sobrecarga la BD y rompe backups. En serverless (Vercel) el disco local se borra entre ejecuciones, así que “guardar en `public/`” no sirve en producción.

## Opciones consideradas

1. **Binario en la BD (`bytea`)**
   - Pros: nada más que configurar.
   - Contras: BD gigante, backups lentos, sin streaming. Rechazada.

2. **Metadata en BD + storage privado (recomendado)**
   - Local privado en dev/Docker, object storage (S3 / Vercel Blob) en prod, descarga por URL firmada corta.
   - Pros: BD liviana, archivos no públicos, permisos verificados en servidor, auditoría de descarga.
   - Contras: requiere configurar storage y limpieza.

3. **Sin documentos en el MVP, solo metadata**
   - Pros: recorta alcance si el tiempo aprieta (D-008).
   - Contras: menos valor operativo. Es el plan B explícito.

## Decisión (propuesta)

Propuesta: **opción 2, con plan B 3 si el tiempo aprieta**.

- Tabla `documento`: `id`, `empresa_id`, `caso_id`, `nombre`, `mime`, `bytes`, `storage_key`, `hash_sha256`, `subido_por`, `creado_en`. Nunca la ruta pública.
- Archivos fuera de `public/`, con URLs firmadas de minutos y check de permiso `documento:leer` + alcance empresa/sucursal.
- Cada descarga queda en auditoría.

En lenguaje simple: los papeles van en una bodega con llave, la BD solo guarda la ficha que dice en qué caja están y quién puede pedirlos.

## Consecuencias

- Positivo: seguro, auditable, migrable de local a S3 sin cambiar negocio.
- Negativo: hay que implementar validación de tipo/tamaño, antivirus básico o bloqueo por extensión, y borrado lógico coherente.
- Pendiente: cerrar D-003 y D-008 en F6-T1; si hay recorte, quedarse con metadata + carga opcional.
