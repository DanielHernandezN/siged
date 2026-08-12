"use client";
import Link from "next/link";

export default function Home() {


  function ingresar() {
}
  return (
    <main className="
    flex 
    flex-col 
    min-h-screen 
    items-center 
    justify-center 
    gap-8">
      <section>
          <h1 className="text-4xl font-bold"> Bienvenido a SIGED</h1>
          
          <h2> Sistema de Gestión de Eventos Delictuales en Retail</h2>
      </section>

      <section>
        <Link href="/login" 
        className="bg-blue-900 
        hover:bg-blue-500
        text-white 
        font-bold 
        py-2 px-4 
        border border-blue-200
        active: scale-95
        rounded">
        Ingresar        
        </Link>
      </section>

    </main>
  );
}



