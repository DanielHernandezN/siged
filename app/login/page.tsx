"use client";

import Image from "next/image";

export default function Home() {
    

    return( 
        
    <main className="flex min-h-screen">    
       <section className="
            flex-1
            flex
            flex-col
            items-center
            justify-center
            gap-8
            bg-blue-950
            text-white
            ">            
            <Image src="/logo-siged.jpeg"
            alt="Logo SIGED"
            width={220}
            height={60}
            className="rounded-2xl"
            />
            <p className="text-center text-2xl">
              Sistema de Gestión de Eventos Delictuales en Retail
            </p>
        </section>
      
    <section className="flex-1">
        <form>
          <label htmlFor="username">
          Usuario:
          </label>
          
          <input type="text" id="username" name="username" required 
          className="block text-sm font-medium text-gray-700 border rounded-md"/>

          <label htmlFor="password">
          Contraseña:
          </label>
        
          <input type="password" id="password" name="password" required 
          className="block text-sm font-medium text-gray-700 border rounded-md"/>

          <button type="submit">
            Ingresar
          </button>
        
        </form>
    </section>

    </main>
    
)
}