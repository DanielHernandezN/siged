"use client";

export default function Home() {

  function ingresar() {
  console.log("Entrando al sistema...");
}
  return (
    <main className="flex flex-col min-h-screen items-center justify-center gap-8">
      <section>
          <h1 className="text-4xl font-bold"> Bienvenido a SIGED</h1>
          <h2> Sistema de Gestión de Eventos Delictuales en Retail</h2>
      </section>

      <section>
        <button  onClick={ingresar} className="px-6 py-4 bg-blue-900 
                          text-white border border-blue-200 
                          rounded-lg hover:bg-blue-700 active:scale-95">
          Ingresar
        </button>
      </section>
    </main>
  );
}
