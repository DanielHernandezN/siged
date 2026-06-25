export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-16 text-slate-800">
      <div className="mx-auto flex max-w-5xl flex-col gap-10">
        <section className="rounded-3xl bg-white p-10 shadow-sm ring-1 ring-slate-200">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">
            SIGED
          </p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Sistema de Gestión de Evidencias y Delitos
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-600">
            Esta será la pantalla inicial del proyecto. Aquí comenzaremos a
            construir la experiencia para buscar sujetos, registrar casos y
            revisar alertas operativas.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href="#"
              className="rounded-full bg-sky-700 px-5 py-3 font-medium text-white transition hover:bg-sky-800"
            >
              Iniciar sesión
            </a>
            <a
              href="#"
              className="rounded-full border border-slate-300 px-5 py-3 font-medium text-slate-700 transition hover:bg-slate-100"
            >
              Ver funcionalidades
            </a>
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-3">
          <article className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="text-lg font-semibold">Búsqueda</h2>
            <p className="mt-2 text-sm text-slate-600">
              Buscar sujetos por documento, nombre o historial.
            </p>
          </article>
          <article className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="text-lg font-semibold">Casos</h2>
            <p className="mt-2 text-sm text-slate-600">
              Registrar incidentes y mantener trazabilidad.
            </p>
          </article>
          <article className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="text-lg font-semibold">Alertas</h2>
            <p className="mt-2 text-sm text-slate-600">
              Revisar medidas cautelares y reincidencia.
            </p>
          </article>
        </section>
      </div>
    </main>
  );
}
