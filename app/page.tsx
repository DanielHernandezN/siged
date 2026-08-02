export default function Home() {

  return (
    <main className="flex flex-col min-h-screen items-center justify-center gap-8">
      <section>
          <h1 className="text-4xl font-bold"> Bienvenido a SIGED</h1>
          <h2> Sistema de Gestión de Eventos Delictuales en Retail</h2>
      </section>

      <section>
        <button className="px-6 py-4 bg-blue-900 text-white border border-blue-200 rounded-lg hover:bg-blue-700"> Ingresar</button>
      </section>
    </main>
  );
}
