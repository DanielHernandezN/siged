"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";

export default function LoginPage() {

  const [usuario, setUsuario] = useState("");
  const [contrasena, setContrasena] = useState("");
  function ingresar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }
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
      
    <section className="flex-1 bg-white flex items-center justify-center">

    <div className=" 
        flex 
        flex-col 
        gap-4 
        w-70 
        p-10 
        rounded-lg 
        shadow-lg 
        bg-white
        "> 

        <form  onSubmit={ingresar}>
          <h1 className="text-xl font-bold text-center mb-6
          text-gray-800">Iniciar Sesión</h1>

          <label htmlFor="username" 
          className="block text-sm font-medium text-gray-700">
          Usuario:
          </label>
          
          <input type="text" id="username" name="username" 
          onChange={(event) => setUsuario(event.target.value)}
          value={usuario}

          required className="block w-full px-3 py-2 
          text-sm font-medium text-gray-700 border rounded-md"
          placeholder="Ej: Siged01"
          />

          <label htmlFor="password" 
          className="block text-sm font-medium text-gray-700
          mt-4">
          
          Contraseña: 
          </label>
        
          <input type="password" id="password" name="password" 
          onChange={(event) => setContrasena(event.target.value)}
          value={contrasena}

          required 
          className="block w-full px-3 py-2 text-sm 
          font-medium text-gray-700 border rounded-md"
          placeholder="Ingrese Contraseña"/>

        <div className="flex justify-center mt-4">
          <button type="submit" 
          className="
          bg-blue-900
          hover:bg-blue-500
          text-white 
          font-bold
          py-2 px-4 
          border border-blue-200
          active:scale-90
          rounded">Ingresar</button>
        </div>
        </form>

    </div>
    </section>

    </main>
    
)
}